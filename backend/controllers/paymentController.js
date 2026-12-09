const crypto = require('crypto');
const Payment = require('../models/Payment');
const PaymentReversal = require('../models/PaymentReversal');
const PaymentLog = require('../models/PaymentLog');
const Auction = require('../models/Auction');
const Bid = require('../models/Bid');
const {
  getActiveProviderName,
  getPaymentProvider,
  isSimulationAllowed,
  getPublicPaymentCapabilities
} = require('../services/payments/paymentGateway');
const {
  PAYMENT_STATES,
  transitionPaymentState,
  resolveLegacyInternalState
} = require('../services/payments/paymentStateMachine');
const {
  fulfillSuccessfulPayment,
  applyReversalFinancialAdjustment,
  reconcileSinglePayment,
  reconcilePendingPayments
} = require('../services/payments/paymentReconciliationService');
const { recordPaymentLog } = require('../services/payments/paymentAuditLogger');

const PENDING_WINDOW_MS = 10 * 60 * 1000; // 10 minutes validity window for pending USSD push

const generateUniqueThirdPartyRef = () => {
  return `PA${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
};

const generateUniqueTransactionRef = () => {
  const ts = Date.now().toString(36).toUpperCase();
  const rnd = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `TX${ts}${rnd}`;
};

const generateLegacySandboxTxId = () => {
  const dateStr = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const randomChars = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `MP${dateStr}.${randomChars}`;
};

const formatMpesaPhone = (phone) => {
  if (!phone) return '';
  let cleaned = String(phone).replace(/\D/g, '');
  if (cleaned.startsWith('258')) {
    cleaned = cleaned.substring(3);
  }
  return cleaned;
};

const timingSafeEqualString = (a, b) => {
  if (!a || !b) return false;
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

// @desc    Get non-secret payment gateway capabilities for UI
// @route   GET /api/payments/config
// @access  Private
exports.getPaymentConfig = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      data: getPublicPaymentCapabilities()
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Initiate M-Pesa C2B Payment
// @route   POST /api/payments/mpesa/initiate
// @access  Private
exports.initiateMpesaPayment = async (req, res) => {
  try {
    const { auctionId, phoneNumber, initialBidAmount, type } = req.body;

    if (!auctionId || !phoneNumber) {
      return res.status(400).json({
        success: false,
        error: 'Por favor, forneça o ID do leilão e número de telefone M-Pesa.'
      });
    }

    const auction = await Auction.findById(auctionId);
    if (!auction) {
      return res.status(404).json({
        success: false,
        error: 'Leilão não encontrado.'
      });
    }

    const paymentType = type === 'auction_settlement' ? 'auction_settlement' : 'participation_fee';

    // Server-side authoritative amount calculation (never trust client-supplied amount)
    let authoritativeAmount = 0;
    if (paymentType === 'participation_fee') {
      if (auction.status === 'finished' || auction.isEnded) {
        return res.status(400).json({
          success: false,
          error: 'Este leilão já se encontra encerrado.'
        });
      }

      const alreadyParticipant = (auction.participants || []).some(
        (p) => p.user && p.user.toString() === req.user.id.toString()
      );
      const alreadyPaid = await Payment.exists({
        user: req.user.id,
        auction: auction._id,
        type: 'participation_fee',
        status: { $in: ['completed', 'COMPLETED'] }
      });

      if (alreadyParticipant || alreadyPaid) {
        return res.status(400).json({
          success: false,
          error: 'Já efectuou o pagamento da taxa de participação para este leilão.'
        });
      }

      authoritativeAmount = auction.participationFee !== undefined && auction.participationFee !== null
        ? Number(auction.participationFee)
        : 1000;

      if (authoritativeAmount <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Este leilão possui participação gratuita e não requer pagamento M-Pesa.'
        });
      }
    } else {
      // auction_settlement: only winner of finished auction may settle
      if (auction.status !== 'finished') {
        return res.status(400).json({
          success: false,
          error: 'A liquidação final só está disponível após o encerramento do leilão.'
        });
      }
      if (!auction.winner || auction.winner.toString() !== req.user.id.toString()) {
        return res.status(403).json({
          success: false,
          error: 'Apenas o vencedor do leilão pode liquidar este lote.'
        });
      }

      const highestBid = await Bid.findOne({ auction: auction._id }).sort('-amount');
      const basePrice = highestBid ? highestBid.amount : auction.currentPrice;
      const taxAmount = auction.applyTax && !auction.taxInclusive
        ? basePrice * ((auction.taxRate || 0) / 100)
        : 0;
      const retainedDeposit = Number(auction.participationFee) || 0;
      authoritativeAmount = Math.max(0, Number((basePrice + taxAmount - retainedDeposit).toFixed(2)));

      if (authoritativeAmount <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Não existe saldo pendente a liquidar para este leilão.'
        });
      }
    }

    const cleanedPhone = formatMpesaPhone(phoneNumber);
    if (!/^(84|85)\d{7}$/.test(cleanedPhone)) {
      return res.status(400).json({
        success: false,
        error: 'Número M-Pesa inválido. Insira um número Vodacom válido em Moçambique (ex: 84XXXXXXX ou 85XXXXXXX).'
      });
    }

    // Prevent duplicate concurrent C2B pushes for the same user + auction + type
    const activePending = await Payment.findOne({
      user: req.user.id,
      auction: auction._id,
      type: paymentType,
      internalState: { $in: [PAYMENT_STATES.INITIATED, PAYMENT_STATES.PENDING, PAYMENT_STATES.PROCESSING] },
      createdAt: { $gte: new Date(Date.now() - 2 * 60 * 1000) }
    }).sort('-createdAt');

    if (activePending) {
      return res.status(200).json({
        success: true,
        reusedPending: true,
        message: 'Já existe uma solicitação M-Pesa activa a aguardar confirmação no seu telemóvel.',
        data: {
          paymentId: activePending._id,
          reference: activePending.thirdPartyReference || activePending.reference,
          thirdPartyReference: activePending.thirdPartyReference || activePending.reference,
          amount: activePending.amount,
          phoneNumber: activePending.phoneNumber,
          mpesaTransactionId: activePending.mpesaTransactionId || activePending.providerTransactionId,
          status: activePending.status,
          internalState: activePending.internalState,
          provider: activePending.provider,
          type: activePending.type,
          initialBidAmount: activePending.initialBidAmount,
          promptMessage: `Prime Auction: Confirmar pagamento de ${activePending.amount.toLocaleString('pt-MZ')} MZN para o leilão "${auction.title}"?`
        }
      });
    }

    const providerName = getActiveProviderName();
    const provider = getPaymentProvider(providerName);
    const environment = provider.getConfig ? provider.getConfig().environment : 'sandbox';
    const thirdPartyReference = generateUniqueThirdPartyRef();
    const transactionReference = generateUniqueTransactionRef();
    const formattedMSISDN = `258${cleanedPhone}`;

    // Create Payment record first in INITIATED state (never COMPLETED on initiation!)
    const paymentDoc = await Payment.create({
      user: req.user.id,
      auction: auction._id,
      amount: authoritativeAmount,
      phoneNumber: `+258 ${cleanedPhone.substring(0, 2)} ${cleanedPhone.substring(2, 5)} ${cleanedPhone.substring(5)}`,
      mpesaTransactionId: providerName === 'legacy_v1x_sandbox' ? generateLegacySandboxTxId() : undefined,
      reference: thirdPartyReference,
      thirdPartyReference,
      transactionReference,
      provider: providerName,
      environment,
      status: 'pending',
      internalState: PAYMENT_STATES.INITIATED,
      paymentMethod: 'M-Pesa (Vodacom)',
      type: paymentType,
      initialBidAmount: initialBidAmount ? Number(initialBidAmount) : null,
      expiresAt: new Date(Date.now() + PENDING_WINDOW_MS),
      statusHistory: [{
        fromState: null,
        toState: PAYMENT_STATES.INITIATED,
        reason: 'Pagamento iniciado pelo utilizador',
        source: 'initiate',
        actor: req.user.id,
        timestamp: new Date()
      }]
    });

    // Dispatch C2B payment request via selected provider
    const c2bResult = await provider.initiateC2bPayment({
      paymentId: paymentDoc._id,
      transactionReference,
      thirdPartyReference,
      amount: authoritativeAmount,
      customerMsisdn: formattedMSISDN
    });

    const nextState = c2bResult.outcome === 'FAILED'
      ? PAYMENT_STATES.FAILED
      : c2bResult.outcome === 'UNKNOWN'
        ? PAYMENT_STATES.UNKNOWN
        : PAYMENT_STATES.PENDING;

    const extraSet = {
      providerResponseCode: c2bResult.responseCode || null,
      providerResponseDesc: c2bResult.responseDesc || null,
      conversationId: c2bResult.conversationId || null,
      providerTransactionId: c2bResult.transactionId || null
    };

    if (c2bResult.transactionId) {
      extraSet.mpesaTransactionId = c2bResult.transactionId;
    }

    const transitioned = await transitionPaymentState({
      paymentId: paymentDoc._id,
      allowedFromStates: [PAYMENT_STATES.INITIATED],
      toState: nextState,
      reason: c2bResult.responseDesc || `Resposta inicial C2B (${c2bResult.outcome})`,
      source: 'c2b_initiate',
      actor: req.user.id,
      responseCode: c2bResult.responseCode,
      extraSet
    });

    const finalPayment = transitioned.payment || paymentDoc;

    if (nextState === PAYMENT_STATES.FAILED) {
      return res.status(502).json({
        success: false,
        error: c2bResult.responseDesc || 'Não foi possível iniciar o pedido de pagamento na M-Pesa.',
        data: {
          paymentId: finalPayment._id,
          reference: thirdPartyReference,
          status: finalPayment.status,
          internalState: finalPayment.internalState
        }
      });
    }

    res.status(200).json({
      success: true,
      message: 'Solicitação M-Pesa enviada. Por favor confirme a operação no seu telemóvel.',
      data: {
        paymentId: finalPayment._id,
        reference: thirdPartyReference,
        thirdPartyReference,
        transactionReference,
        amount: finalPayment.amount,
        phoneNumber: finalPayment.phoneNumber,
        mpesaTransactionId: finalPayment.mpesaTransactionId || finalPayment.providerTransactionId || null,
        conversationId: finalPayment.conversationId || null,
        status: finalPayment.status,
        internalState: finalPayment.internalState,
        provider: finalPayment.provider,
        type: finalPayment.type,
        initialBidAmount: finalPayment.initialBidAmount,
        vodacomResponse: {
          ResponseCode: c2bResult.responseCode,
          ResponseDesc: c2bResult.responseDesc,
          ConversationID: c2bResult.conversationId
        },
        promptMessage: `Prime Auction: Confirmar pagamento de ${finalPayment.amount.toLocaleString('pt-MZ')} MZN para o leilão "${auction.title}"?`
      }
    });
  } catch (err) {
    console.error('Error initiating M-Pesa payment:', err);
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Query & reconcile payment status (active check via API 03 when applicable)
// @route   GET /api/payments/:id/status
// @access  Private
exports.getPaymentStatus = async (req, res) => {
  try {
    let payment = await Payment.findById(req.params.id)
      .populate('auction', 'title imageUrl currentPrice category')
      .populate('user', 'name email phone');

    if (!payment) {
      return res.status(404).json({ success: false, error: 'Pagamento não encontrado.' });
    }

    if (payment.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Sem permissão para consultar este pagamento.' });
    }

    const currentState = resolveLegacyInternalState(payment);
    const shouldQueryRemote =
      payment.provider === 'mpesa_open_api_v2' &&
      [PAYMENT_STATES.INITIATED, PAYMENT_STATES.PENDING, PAYMENT_STATES.PROCESSING, PAYMENT_STATES.UNKNOWN].includes(currentState);

    if (shouldQueryRemote) {
      await reconcileSinglePayment(payment, {
        source: req.user.role === 'admin' ? 'admin_query' : 'status_poll',
        actor: req.user.id,
        io: req.io
      });
      payment = await Payment.findById(req.params.id)
        .populate('auction', 'title imageUrl currentPrice category')
        .populate('user', 'name email phone');
    }

    res.status(200).json({
      success: true,
      data: payment
    });
  } catch (err) {
    console.error('Error checking payment status:', err);
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Confirm M-Pesa Payment (ONLY available in explicit legacy sandbox simulation mode)
// @route   POST /api/payments/mpesa/confirm
// @access  Private
exports.confirmMpesaPayment = async (req, res) => {
  try {
    if (!isSimulationAllowed()) {
      return res.status(403).json({
        success: false,
        error: 'A confirmação simulada está desactivada. Conclua a autorização no seu telemóvel M-Pesa.'
      });
    }

    const { paymentId, pin } = req.body;

    if (!paymentId || !pin) {
      return res.status(400).json({
        success: false,
        error: 'Por favor, forneça o ID do pagamento e o PIN de simulação.'
      });
    }

    if (!/^\d{4}$/.test(String(pin))) {
      return res.status(400).json({
        success: false,
        error: 'O PIN de simulação deve ser composto por 4 dígitos.'
      });
    }

    const payment = await Payment.findById(paymentId)
      .populate('auction', 'title imageUrl currentPrice category')
      .populate('user', 'name email phone');

    if (!payment) {
      return res.status(404).json({
        success: false,
        error: 'Pagamento não encontrado.'
      });
    }

    if (payment.provider !== 'legacy_v1x_sandbox') {
      return res.status(403).json({
        success: false,
        error: 'Pagamentos da M-Pesa Open API só podem ser confirmados pela rede Vodacom.'
      });
    }

    if (payment.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Não tem permissão para confirmar este pagamento.'
      });
    }

    const currentState = resolveLegacyInternalState(payment);
    if (currentState === PAYMENT_STATES.COMPLETED) {
      return res.status(400).json({
        success: false,
        error: 'Este pagamento já foi concluído anteriormente.'
      });
    }

    const transition = await transitionPaymentState({
      paymentId: payment._id,
      allowedFromStates: [PAYMENT_STATES.INITIATED, PAYMENT_STATES.PENDING, PAYMENT_STATES.PROCESSING, PAYMENT_STATES.UNKNOWN],
      toState: PAYMENT_STATES.COMPLETED,
      reason: 'Confirmação em modo Legacy Sandbox Simulation',
      source: 'legacy_simulation',
      actor: req.user.id
    });

    if (!transition.updated) {
      return res.status(409).json({
        success: false,
        error: 'Não foi possível concluir o pagamento devido ao seu estado actual.'
      });
    }

    await fulfillSuccessfulPayment(transition.payment, req.io);

    try {
      const { createNotification } = require('./notificationController');
      await createNotification({
        userId: payment.user._id,
        title: 'Pagamento Confirmado',
        message: payment.type === 'participation_fee'
          ? `Taxa de participação de ${payment.amount.toLocaleString('pt-MZ')} MZN confirmada com sucesso! Agora pode licitar livremente no leilão. 🔨`
          : `Pagamento M-Pesa de ${payment.amount.toLocaleString('pt-MZ')} MZN recebido e confirmado com sucesso! 🏦`,
        type: 'payment',
        link: `/auction/${payment.auction?._id || payment.auction}`
      });
    } catch (notifErr) {
      console.error('Error creating payment notification:', notifErr);
    }

    res.status(200).json({
      success: true,
      message: 'Pagamento M-Pesa confirmado com sucesso! ✓',
      data: {
        receipt: {
          receiptNumber: transition.payment._id,
          mpesaTransactionId: transition.payment.mpesaTransactionId,
          reference: transition.payment.thirdPartyReference || transition.payment.reference,
          amount: transition.payment.amount,
          phoneNumber: transition.payment.phoneNumber,
          status: 'COMPLETADO',
          auctionTitle: payment.auction?.title || 'Leilão Prime',
          userName: payment.user?.name,
          date: transition.payment.completedAt,
          paymentMethod: 'Vodacom M-Pesa (Sandbox Simulation)'
        }
      }
    });
  } catch (err) {
    console.error('Error confirming M-Pesa payment:', err);
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Query Customer Masked Name (API 05 - complementary UX feature when authorized)
// @route   POST /api/payments/mpesa/customer-name
// @access  Private
exports.queryMpesaCustomerName = async (req, res) => {
  try {
    const { phoneNumber } = req.body;
    const cleaned = formatMpesaPhone(phoneNumber);
    if (!/^(84|85)\d{7}$/.test(cleaned)) {
      return res.status(400).json({
        success: false,
        error: 'Número M-Pesa inválido (84 ou 85).'
      });
    }

    if (getActiveProviderName() !== 'mpesa_open_api_v2') {
      return res.status(400).json({
        success: false,
        error: 'Consulta de nome disponível apenas com M-Pesa Open API v2 activa.'
      });
    }

    const provider = getPaymentProvider('mpesa_open_api_v2');
    const result = await provider.queryCustomerMaskedName({
      customerMsisdn: `258${cleaned}`,
      thirdPartyReference: generateUniqueThirdPartyRef()
    });

    if (!result.ok) {
      return res.status(404).json({
        success: false,
        error: result.responseDesc || 'Não foi possível consultar o titular desta carteira M-Pesa.'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        customerName: result.customerName,
        responseCode: result.responseCode
      }
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Admin: Request M-Pesa Transaction Reversal (API 04)
// @route   POST /api/payments/:id/reverse
// @access  Private/Admin
exports.reverseMpesaPayment = async (req, res) => {
  try {
    const { reason, amount } = req.body;

    if (!reason || String(reason).trim().length < 5) {
      return res.status(400).json({
        success: false,
        error: 'Por favor, forneça um motivo detalhado para a reversão (mínimo 5 caracteres).'
      });
    }

    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ success: false, error: 'Pagamento não encontrado.' });
    }

    if (payment.provider !== 'mpesa_open_api_v2') {
      return res.status(400).json({
        success: false,
        error: 'Apenas transacções processadas pela M-Pesa Open API v2 suportam reversão directa.'
      });
    }

    const currentState = resolveLegacyInternalState(payment);
    if (![PAYMENT_STATES.COMPLETED, PAYMENT_STATES.PARTIALLY_REVERSED].includes(currentState)) {
      return res.status(400).json({
        success: false,
        error: `Pagamento no estado "${currentState}" não é elegível para reversão.`
      });
    }

    const originalTxId = payment.providerTransactionId || payment.mpesaTransactionId;
    if (!originalTxId) {
      return res.status(400).json({
        success: false,
        error: 'Transacção sem identificador M-Pesa (TransactionID) registado para reversão.'
      });
    }

    const remainingReversible = Number((payment.amount - (payment.reversedAmount || 0)).toFixed(2));
    if (remainingReversible <= 0) {
      return res.status(400).json({
        success: false,
        error: 'O montante total deste pagamento já foi revertido.'
      });
    }

    const reversalAmount = amount !== undefined && amount !== null && Number(amount) > 0
      ? Number(amount)
      : remainingReversible;

    if (reversalAmount > remainingReversible) {
      return res.status(400).json({
        success: false,
        error: `O montante pedido (${reversalAmount} MZN) excede o saldo reversível (${remainingReversible} MZN).`
      });
    }

    const existingPendingReversal = await PaymentReversal.findOne({
      payment: payment._id,
      status: { $in: ['PENDING', 'PROCESSING', 'UNKNOWN'] }
    });
    if (existingPendingReversal) {
      return res.status(409).json({
        success: false,
        error: 'Já existe um pedido de reversão em curso para este pagamento.'
      });
    }

    // Lock payment into REVERSAL_PENDING atomically before dispatching API 04
    const lockTransition = await transitionPaymentState({
      paymentId: payment._id,
      allowedFromStates: [PAYMENT_STATES.COMPLETED, PAYMENT_STATES.PARTIALLY_REVERSED],
      toState: PAYMENT_STATES.REVERSAL_PENDING,
      reason: `Reversão solicitada por admin: ${reason}`,
      source: 'admin_reversal',
      actor: req.user.id
    });

    if (!lockTransition.updated) {
      return res.status(409).json({
        success: false,
        error: 'Conflito de estado ao iniciar a reversão. Tente novamente.'
      });
    }

    const isPartial = reversalAmount < payment.amount;
    const reversalRef = generateUniqueThirdPartyRef();

    const reversalDoc = await PaymentReversal.create({
      payment: payment._id,
      requestedBy: req.user.id,
      originalTransactionId: originalTxId,
      thirdPartyReference: reversalRef,
      amount: reversalAmount,
      isPartial,
      reason: String(reason).trim(),
      status: 'PENDING'
    });

    const provider = getPaymentProvider('mpesa_open_api_v2');
    let revResult;
    try {
      revResult = await provider.reverseTransaction({
        paymentId: payment._id,
        reversalId: reversalDoc._id,
        originalTransactionId: originalTxId,
        thirdPartyReference: reversalRef,
        reversalAmount: isPartial ? reversalAmount : null
      });
    } catch (configOrDispatchErr) {
      reversalDoc.status = 'FAILED';
      reversalDoc.responseDesc = configOrDispatchErr.message;
      await reversalDoc.save();

      await transitionPaymentState({
        paymentId: payment._id,
        allowedFromStates: [PAYMENT_STATES.REVERSAL_PENDING],
        toState: currentState,
        reason: `Falha ao iniciar reversão: ${configOrDispatchErr.message}`,
        source: 'admin_reversal',
        actor: req.user.id
      });

      return res.status(400).json({
        success: false,
        error: configOrDispatchErr.message
      });
    }

    reversalDoc.conversationId = revResult.conversationId || null;
    reversalDoc.reversalTransactionId = revResult.reversalTransactionId || null;
    reversalDoc.responseCode = revResult.responseCode || null;
    reversalDoc.responseDesc = revResult.responseDesc || null;

    if (revResult.outcome === 'FAILED') {
      reversalDoc.status = 'FAILED';
      await reversalDoc.save();

      await transitionPaymentState({
        paymentId: payment._id,
        allowedFromStates: [PAYMENT_STATES.REVERSAL_PENDING],
        toState: currentState,
        reason: `Reversão recusada pela M-Pesa: ${revResult.responseDesc || revResult.responseCode}`,
        source: 'admin_reversal',
        actor: req.user.id,
        responseCode: revResult.responseCode
      });

      return res.status(502).json({
        success: false,
        error: revResult.responseDesc || 'A M-Pesa recusou o pedido de reversão.',
        data: reversalDoc
      });
    }

    reversalDoc.status = revResult.outcome === 'UNKNOWN' ? 'UNKNOWN' : 'PROCESSING';
    await reversalDoc.save();

    // Immediately verify reversal status via API 03 if we got an accepted/ambiguous response
    const statusCheck = await provider.queryTransactionStatus({
      paymentId: payment._id,
      reversalId: reversalDoc._id,
      thirdPartyReference: reversalRef,
      queryReference: revResult.reversalTransactionId || revResult.conversationId || reversalRef
    });

    reversalDoc.lastQueriedAt = new Date();
    reversalDoc.transactionStatus = statusCheck.transactionStatus || null;

    if (statusCheck.querySucceeded && statusCheck.mappedState === PAYMENT_STATES.COMPLETED) {
      reversalDoc.status = 'COMPLETED';
      reversalDoc.completedAt = new Date();
      await reversalDoc.save();
      await applyReversalFinancialAdjustment(payment, reversalDoc, req.io);
    } else {
      await reversalDoc.save();
    }

    res.status(200).json({
      success: true,
      message: reversalDoc.status === 'COMPLETED'
        ? 'Reversão M-Pesa concluída com sucesso!'
        : 'Pedido de reversão submetido. Aguardar confirmação final via consulta de estado.',
      data: reversalDoc
    });
  } catch (err) {
    console.error('Error reversing M-Pesa payment:', err);
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Admin: List payment reversals
// @route   GET /api/payments/reversals
// @access  Private/Admin
exports.getPaymentReversals = async (req, res) => {
  try {
    const reversals = await PaymentReversal.find({})
      .populate('payment', 'thirdPartyReference reference amount mpesaTransactionId status internalState')
      .populate('requestedBy', 'name email')
      .sort('-createdAt')
      .limit(100);

    res.status(200).json({
      success: true,
      count: reversals.length,
      data: reversals
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Admin/Cron: Reconcile pending M-Pesa payments & expired auctions
// @route   POST /api/payments/reconcile-pending
// @access  Private/Admin or CRON_SECRET header
exports.reconcilePendingEndpoint = async (req, res) => {
  try {
    const cronSecret = process.env.CRON_SECRET;
    const providedSecret = req.headers['x-cron-secret'] || (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.split(' ')[1] : null);
    const isCronAuthorized = Boolean(cronSecret && timingSafeEqualString(providedSecret, cronSecret));

    if (!isCronAuthorized && req.user?.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Sem permissão para executar reconciliação.' });
    }

    const summary = await reconcilePendingPayments(req.io);
    res.status(200).json({
      success: true,
      data: summary
    });
  } catch (err) {
    console.error('Error in reconcilePendingEndpoint:', err);
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Get user payments history
// @route   GET /api/payments/my-payments
// @access  Private
exports.getUserPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.user.id })
      .populate('auction', 'title imageUrl currentPrice')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: payments.length,
      data: payments
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Get single payment receipt
// @route   GET /api/payments/receipt/:id
// @access  Private
exports.getPaymentReceipt = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('auction', 'title imageUrl category currentPrice')
      .populate('user', 'name email phone');

    if (!payment) {
      return res.status(404).json({ success: false, error: 'Comprovativo não encontrado.' });
    }

    if (payment.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Acesso negado ao comprovativo.' });
    }

    res.status(200).json({
      success: true,
      data: payment
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Get all payments for admin
// @route   GET /api/payments/all
// @access  Private/Admin
exports.getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find({})
      .populate('auction', 'title imageUrl currentPrice')
      .populate('user', 'name email phone')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: payments.length,
      data: payments
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Admin: Get recent payment audit logs
// @route   GET /api/payments/logs
// @access  Private/Admin
exports.getPaymentLogs = async (req, res) => {
  try {
    const logs = await PaymentLog.find({})
      .sort('-createdAt')
      .limit(100);

    res.status(200).json({
      success: true,
      count: logs.length,
      data: logs
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Vodacom M-Pesa Webhook Callback Receiver (Hardened with cross-verification)
// @route   POST /api/payments/mpesa/callback
// @access  Public (Vodacom IPG Servers)
exports.handleMpesaCallback = async (req, res) => {
  const payload = req.body || {};
  const thirdPartyRef = payload.input_ThirdPartyReference || payload.output_ThirdPartyReference || payload.thirdPartyReference;
  const conversationId = payload.input_ConversationID || payload.output_ConversationID || payload.conversationId;
  const transactionId = payload.input_TransactionID || payload.output_TransactionID || payload.transactionId;
  const resultCode = payload.input_ResultCode || payload.output_ResponseCode || payload.resultCode;

  try {
    // Optional shared-secret validation if configured with Vodacom/gateway
    const webhookSecret = process.env.MPESA_WEBHOOK_SECRET;
    if (webhookSecret) {
      const provided = req.headers['x-mpesa-webhook-secret'] || req.query.token;
      if (!timingSafeEqualString(provided, webhookSecret)) {
        await recordPaymentLog({
          operation: 'webhook_callback',
          direction: 'inbound',
          reference: thirdPartyRef || null,
          conversationId: conversationId || null,
          httpStatus: 401,
          success: false,
          requestPayload: payload,
          errorMessage: 'Callback rejeitado: segredo de webhook inválido ou ausente'
        });
        return res.status(401).json({ ResultCode: 'INS-1', ResultDesc: 'Unauthorized webhook' });
      }
    }

    // Locate payment uniquely by thirdPartyReference or conversationId (fallback to reference only for legacy)
    let payment = null;
    if (thirdPartyRef) {
      payment = await Payment.findOne({
        $or: [
          { thirdPartyReference: thirdPartyRef },
          { reference: thirdPartyRef }
        ]
      }).sort('-createdAt');
    } else if (conversationId) {
      payment = await Payment.findOne({ conversationId }).sort('-createdAt');
    }

    await recordPaymentLog({
      paymentId: payment?._id || null,
      provider: payment?.provider || getActiveProviderName(),
      environment: payment?.environment || 'sandbox',
      operation: 'webhook_callback',
      direction: 'inbound',
      reference: thirdPartyRef || null,
      conversationId: conversationId || null,
      httpStatus: 200,
      responseCode: resultCode ? String(resultCode) : null,
      success: Boolean(payment),
      requestPayload: payload
    });

    if (!payment) {
      return res.status(200).json({ ResultCode: 'INS-0', ResultDesc: 'Callback acknowledged (payment not matched)' });
    }

    const currentState = resolveLegacyInternalState(payment);
    if (currentState === PAYMENT_STATES.COMPLETED) {
      // Idempotent acknowledgement for duplicate callbacks
      return res.status(200).json({ ResultCode: 'INS-0', ResultDesc: 'Callback already processed' });
    }

    // Zero-trust verification for M-Pesa Open API v2: never rely solely on unauthenticated callback body;
    // confirm authoritative state directly via Query Transaction Status (API 03).
    if (payment.provider === 'mpesa_open_api_v2') {
      if (transactionId && !payment.providerTransactionId) {
        await Payment.updateOne(
          { _id: payment._id },
          { $set: { providerTransactionId: transactionId, mpesaTransactionId: transactionId } }
        );
        payment.providerTransactionId = transactionId;
      }

      await reconcileSinglePayment(payment, {
        source: 'webhook_verified_by_query',
        io: req.io
      });

      return res.status(200).json({ ResultCode: 'INS-0', ResultDesc: 'Callback processed and verified' });
    }

    // Legacy v1x sandbox path (only when webhook secret passed or non-production)
    if (payment.provider === 'legacy_v1x_sandbox') {
      if (!webhookSecret && process.env.NODE_ENV === 'production') {
        return res.status(403).json({ ResultCode: 'INS-1', ResultDesc: 'Callback verification required in production' });
      }

      if (resultCode === 'INS-0' || resultCode === '0') {
        const extraSet = {};
        if (transactionId) {
          extraSet.mpesaTransactionId = transactionId;
          extraSet.providerTransactionId = transactionId;
        }

        const transition = await transitionPaymentState({
          paymentId: payment._id,
          allowedFromStates: [PAYMENT_STATES.INITIATED, PAYMENT_STATES.PENDING, PAYMENT_STATES.PROCESSING, PAYMENT_STATES.UNKNOWN],
          toState: PAYMENT_STATES.COMPLETED,
          reason: 'Confirmado via callback legado',
          source: 'webhook_legacy',
          responseCode: String(resultCode),
          extraSet
        });

        if (transition.updated && transition.payment) {
          await fulfillSuccessfulPayment(transition.payment, req.io);
        }
      } else {
        const transition = await transitionPaymentState({
          paymentId: payment._id,
          allowedFromStates: [PAYMENT_STATES.INITIATED, PAYMENT_STATES.PENDING, PAYMENT_STATES.PROCESSING],
          toState: PAYMENT_STATES.FAILED,
          reason: 'Callback legado indicou falha/cancelamento',
          source: 'webhook_legacy',
          responseCode: resultCode ? String(resultCode) : null
        });

        if (transition.updated && req.io) {
          req.io.to(`user_${payment.user}`).emit('payment_failed', {
            paymentId: payment._id,
            reference: payment.thirdPartyReference || payment.reference,
            reason: 'Transação cancelada ou recusada no telemóvel.'
          });
        }
      }
    }

    res.status(200).json({ ResultCode: 'INS-0', ResultDesc: 'Callback processed successfully' });
  } catch (err) {
    console.error('Error in M-Pesa Callback:', err);
    res.status(200).json({ ResultCode: 'INS-1', ResultDesc: 'Callback processing failed' });
  }
};

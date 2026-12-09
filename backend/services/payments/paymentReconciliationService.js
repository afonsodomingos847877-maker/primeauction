const crypto = require('crypto');
const Payment = require('../../models/Payment');
const PaymentReversal = require('../../models/PaymentReversal');
const Auction = require('../../models/Auction');
const Bid = require('../../models/Bid');
const User = require('../../models/User');
const WalletTransaction = require('../../models/WalletTransaction');
const Notification = require('../../models/Notification');
const { getPaymentProvider } = require('./paymentGateway');
const {
  PAYMENT_STATES,
  transitionPaymentState,
  resolveLegacyInternalState
} = require('./paymentStateMachine');
const { recordPaymentLog } = require('./paymentAuditLogger');
const { releaseAuctionGuarantees } = require('../../utils/financialReconciler');

const generateLedgerRef = (prefix) => {
  const dateStr = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const random = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `${prefix}-${dateStr}-${random}`;
};

/**
 * Idempotently fulfills business side-effects after a payment is confirmed COMPLETED.
 * Guards against duplicate WalletTransaction / participant registration / double wallet credit.
 */
const fulfillSuccessfulPayment = async (payment, io) => {
  try {
    const auction = await Auction.findById(payment.auction);
    if (!auction) return;

    const userId = payment.user?._id || payment.user;

    if (payment.type === 'auction_settlement') {
      // Idempotent settlement ledger record
      const existingSettlementTx = await WalletTransaction.findOne({
        relatedPayment: payment._id,
        type: 'deposit'
      });

      if (!existingSettlementTx) {
        const userDoc = await User.findById(userId).select('wallet');
        await WalletTransaction.create({
          user: userId,
          auction: auction._id,
          type: 'deposit',
          amount: payment.amount,
          balanceAfter: {
            available: userDoc?.wallet?.availableBalance || 0,
            reserved: userDoc?.wallet?.reservedBalance || 0
          },
          status: 'completed',
          isRefundableFee: false,
          description: `Liquidação de arrematação via ${payment.paymentMethod || 'M-Pesa'} para o leilão: ${auction.title}`,
          reference: generateLedgerRef('LIQ'),
          relatedPayment: payment._id,
          mpesaTransactionId: payment.mpesaTransactionId || payment.providerTransactionId || null,
          metadata: {
            phoneNumber: payment.phoneNumber,
            paymentMethod: payment.paymentMethod,
            auctionTitle: auction.title,
            thirdPartyReference: payment.thirdPartyReference || payment.reference
          }
        });

        await Notification.create({
          user: userId,
          title: 'Liquidação Confirmada',
          message: `Pagamento de liquidação de ${payment.amount.toLocaleString('pt-MZ')} MZN confirmado para o leilão "${auction.title}".`,
          type: 'payment',
          link: `/auction/${auction._id}`
        });
      }

      if (io) {
        io.to(`user_${userId}`).emit('payment_confirmed', {
          paymentId: payment._id,
          reference: payment.thirdPartyReference || payment.reference,
          amount: payment.amount,
          status: 'completed'
        });
      }
      return;
    }

    // Default: participation_fee (refundable guarantee)
    const alreadyReservedTx = await WalletTransaction.findOne({
      relatedPayment: payment._id,
      type: 'fee_reservation'
    });

    const alreadyParticipant = (auction.participants || []).some(
      (p) => p.user && p.user.toString() === userId.toString()
    );

    if (!alreadyParticipant) {
      await Auction.updateOne(
        { _id: auction._id, 'participants.user': { $ne: userId } },
        {
          $push: {
            participants: {
              user: userId,
              payment: payment._id,
              paidAt: payment.completedAt || new Date()
            }
          }
        }
      );
    }

    if (!alreadyReservedTx) {
      const updatedUser = await User.findByIdAndUpdate(
        userId,
        { $inc: { 'wallet.reservedBalance': payment.amount } },
        { new: true }
      );

      await WalletTransaction.create({
        user: userId,
        auction: auction._id,
        type: 'fee_reservation',
        amount: payment.amount,
        balanceAfter: {
          available: updatedUser?.wallet?.availableBalance || 0,
          reserved: updatedUser?.wallet?.reservedBalance || payment.amount
        },
        status: 'completed',
        isRefundableFee: true,
        description: `Garantia de participação reservada via ${payment.paymentMethod || 'M-Pesa'} para o leilão: ${auction.title}`,
        reference: generateLedgerRef('RES'),
        relatedPayment: payment._id,
        mpesaTransactionId: payment.mpesaTransactionId || payment.providerTransactionId || null,
        metadata: {
          phoneNumber: payment.phoneNumber,
          paymentMethod: payment.paymentMethod,
          auctionTitle: auction.title,
          thirdPartyReference: payment.thirdPartyReference || payment.reference,
          refundableNotice: 'Garantia reembolsável após encerramento do leilão conforme regras contratuais'
        }
      });

      await Notification.create({
        user: userId,
        title: 'Taxa de Inscrição Registada',
        message: `Pagamento de ${payment.amount.toLocaleString('pt-MZ')} MZN confirmado como garantia reembolsável para o leilão "${auction.title}". O valor será libertado para a sua carteira após o encerramento.`,
        type: 'payment',
        link: `/auction/${auction._id}`
      });
    }

    // Place optional initial bid if auction is active and bid exceeds currentPrice
    if (payment.initialBidAmount && auction.status === 'active' && !auction.isEnded) {
      const freshAuction = await Auction.findById(auction._id);
      if (freshAuction && payment.initialBidAmount > freshAuction.currentPrice) {
        const bid = await Bid.create({
          auction: freshAuction._id,
          user: userId,
          amount: payment.initialBidAmount
        });

        freshAuction.currentPrice = payment.initialBidAmount;
        await freshAuction.save();
        await bid.populate({ path: 'user', select: 'name profilePhoto' });

        if (io) {
          io.to(freshAuction._id.toString()).emit('new_bid', {
            auctionId: freshAuction._id.toString(),
            currentPrice: payment.initialBidAmount,
            bid,
            endTime: freshAuction.endTime,
            wasExtended: false,
            extendedMinutes: 3
          });
        }
      }
    }

    if (io) {
      io.to(`user_${userId}`).emit('participation_confirmed', {
        auctionId: auction._id.toString(),
        paymentId: payment._id,
        amount: payment.amount,
        status: 'completed'
      });
      io.to(`user_${userId}`).emit('payment_confirmed', {
        paymentId: payment._id,
        reference: payment.thirdPartyReference || payment.reference,
        amount: payment.amount,
        status: 'completed'
      });
    }
  } catch (err) {
    console.error('[PaymentReconciliation] Error fulfilling successful payment:', err);
  }
};

/**
 * Applies ledger & participation adjustments after a confirmed M-Pesa reversal.
 * Never mutates or deletes original Payment / WalletTransaction history.
 */
const applyReversalFinancialAdjustment = async (payment, reversalDoc, io) => {
  const userId = payment.user?._id || payment.user;
  const auction = await Auction.findById(payment.auction);
  const newReversedTotal = Number(((payment.reversedAmount || 0) + reversalDoc.amount).toFixed(2));
  const isFullReversal = newReversedTotal >= payment.amount;
  const targetState = isFullReversal ? PAYMENT_STATES.REVERSED : PAYMENT_STATES.PARTIALLY_REVERSED;

  await transitionPaymentState({
    paymentId: payment._id,
    allowedFromStates: [PAYMENT_STATES.REVERSAL_PENDING],
    toState: targetState,
    reason: `Reversão confirmada: ${reversalDoc.reason}`,
    source: 'reversal',
    actor: reversalDoc.requestedBy,
    responseCode: reversalDoc.responseCode,
    extraSet: {
      reversedAmount: newReversedTotal
    }
  });

  // Ensure idempotency per reversal document
  const existingReversalTx = await WalletTransaction.findOne({
    reference: `REV-${reversalDoc.thirdPartyReference}`
  });

  if (!existingReversalTx) {
    let userDoc = await User.findById(userId);
    if (payment.type === 'participation_fee' && userDoc) {
      const currentReserved = userDoc.wallet?.reservedBalance || 0;
      const decrementReserved = Math.min(currentReserved, reversalDoc.amount);
      if (decrementReserved > 0) {
        userDoc = await User.findByIdAndUpdate(
          userId,
          { $inc: { 'wallet.reservedBalance': -decrementReserved } },
          { new: true }
        );
      }
    }

    await WalletTransaction.create({
      user: userId,
      auction: payment.auction,
      type: 'payment_reversal',
      amount: reversalDoc.amount,
      balanceAfter: {
        available: userDoc?.wallet?.availableBalance || 0,
        reserved: userDoc?.wallet?.reservedBalance || 0
      },
      status: 'completed',
      isRefundableFee: false,
      description: `Reversão M-Pesa (${isFullReversal ? 'Total' : 'Parcial'}) referente ao pagamento ${payment.thirdPartyReference || payment.reference}: ${reversalDoc.reason}`,
      reference: `REV-${reversalDoc.thirdPartyReference}`,
      relatedPayment: payment._id,
      mpesaTransactionId: reversalDoc.reversalTransactionId || payment.mpesaTransactionId || null,
      metadata: {
        reversalId: reversalDoc._id,
        originalTransactionId: reversalDoc.originalTransactionId,
        reason: reversalDoc.reason
      }
    });

    if (isFullReversal && auction && auction.status !== 'finished') {
      await Auction.updateOne(
        { _id: auction._id },
        { $pull: { participants: { payment: payment._id } } }
      );
    }

    await Notification.create({
      user: userId,
      title: 'Reversão M-Pesa Processada',
      message: `Foi processada uma reversão de ${reversalDoc.amount.toLocaleString('pt-MZ')} MZN para a sua carteira M-Pesa.${auction ? ` (Leilão: "${auction.title}")` : ''}`,
      type: 'payment',
      link: '/profile'
    });
  }

  if (io) {
    io.to(`user_${userId}`).emit('payment_reversed', {
      paymentId: payment._id,
      amount: reversalDoc.amount,
      state: targetState
    });
  }
};

/**
 * Queries the M-Pesa Open API for an in-flight payment and updates internal state safely.
 */
const reconcileSinglePayment = async (paymentDoc, { source = 'status_query', actor = null, io = null } = {}) => {
  if (!paymentDoc) return null;

  const currentState = resolveLegacyInternalState(paymentDoc);
  const queryableStates = [
    PAYMENT_STATES.INITIATED,
    PAYMENT_STATES.PENDING,
    PAYMENT_STATES.PROCESSING,
    PAYMENT_STATES.UNKNOWN
  ];

  if (!queryableStates.includes(currentState)) {
    return paymentDoc;
  }

  if (paymentDoc.provider !== 'mpesa_open_api_v2') {
    return paymentDoc;
  }

  const provider = getPaymentProvider('mpesa_open_api_v2');
  const thirdPartyRef = paymentDoc.thirdPartyReference || paymentDoc.reference;
  const queryRef = paymentDoc.providerTransactionId || paymentDoc.mpesaTransactionId || paymentDoc.conversationId || thirdPartyRef;

  const statusResult = await provider.queryTransactionStatus({
    paymentId: paymentDoc._id,
    thirdPartyReference: thirdPartyRef,
    queryReference: queryRef
  });

  const extraSet = {
    lastStatusQueryAt: new Date(),
    providerResponseCode: statusResult.responseCode || paymentDoc.providerResponseCode,
    providerResponseDesc: statusResult.responseDesc || paymentDoc.providerResponseDesc,
    providerTransactionStatus: statusResult.transactionStatus || paymentDoc.providerTransactionStatus
  };

  if (statusResult.conversationId && !paymentDoc.conversationId) {
    extraSet.conversationId = statusResult.conversationId;
  }

  // Only transition when query itself succeeded and returned a conclusive mapped state
  if (!statusResult.querySucceeded) {
    await Payment.updateOne({ _id: paymentDoc._id }, { $set: { lastStatusQueryAt: new Date() } });
    return await Payment.findById(paymentDoc._id);
  }

  const targetState = statusResult.mappedState;

  if (targetState === PAYMENT_STATES.COMPLETED) {
    const transition = await transitionPaymentState({
      paymentId: paymentDoc._id,
      allowedFromStates: queryableStates,
      toState: PAYMENT_STATES.COMPLETED,
      reason: `Confirmado via Query Transaction Status (${statusResult.transactionStatus})`,
      source,
      actor,
      responseCode: statusResult.responseCode,
      extraSet
    });

    if (transition.updated && transition.payment) {
      await fulfillSuccessfulPayment(transition.payment, io);
    }
    return transition.payment || (await Payment.findById(paymentDoc._id));
  }

  if (
    targetState === PAYMENT_STATES.CANCELLED ||
    targetState === PAYMENT_STATES.EXPIRED ||
    targetState === PAYMENT_STATES.FAILED
  ) {
    const transition = await transitionPaymentState({
      paymentId: paymentDoc._id,
      allowedFromStates: queryableStates,
      toState: targetState,
      reason: `Estado devolvido pela M-Pesa: ${statusResult.transactionStatus}`,
      source,
      actor,
      responseCode: statusResult.responseCode,
      extraSet
    });

    if (transition.updated && io) {
      io.to(`user_${paymentDoc.user}`).emit('payment_failed', {
        paymentId: paymentDoc._id,
        reference: thirdPartyRef,
        status: transition.payment?.status,
        reason: statusResult.responseDesc || `Transação ${statusResult.transactionStatus}`
      });
    }
    return transition.payment || (await Payment.findById(paymentDoc._id));
  }

  // Inconclusive / N/A -> update metadata without marking paid or failed
  await Payment.updateOne({ _id: paymentDoc._id }, { $set: extraSet });
  return await Payment.findById(paymentDoc._id);
};

/**
 * Reconciles pending M-Pesa Open API v2 payments and expired auctions (serverless-friendly).
 */
const reconcilePendingPayments = async (io = null) => {
  const summary = {
    checkedPayments: 0,
    updatedPayments: 0,
    checkedReversals: 0,
    finalizedAuctions: 0
  };

  const pendingPayments = await Payment.find({
    provider: 'mpesa_open_api_v2',
    internalState: {
      $in: [
        PAYMENT_STATES.INITIATED,
        PAYMENT_STATES.PENDING,
        PAYMENT_STATES.PROCESSING,
        PAYMENT_STATES.UNKNOWN
      ]
    }
  })
    .sort({ createdAt: 1 })
    .limit(50);

  for (const p of pendingPayments) {
    const prevState = p.internalState;
    summary.checkedPayments += 1;
    const updated = await reconcileSinglePayment(p, { source: 'reconciliation', io });
    if (updated && updated.internalState !== prevState) {
      summary.updatedPayments += 1;
    }
  }

  // Also reconcile pending reversals
  const pendingReversals = await PaymentReversal.find({
    status: { $in: ['PENDING', 'PROCESSING', 'UNKNOWN'] }
  }).limit(25);

  const provider = getPaymentProvider('mpesa_open_api_v2');
  for (const rev of pendingReversals) {
    summary.checkedReversals += 1;
    try {
      const statusResult = await provider.queryTransactionStatus({
        paymentId: rev.payment,
        reversalId: rev._id,
        thirdPartyReference: rev.thirdPartyReference,
        queryReference: rev.reversalTransactionId || rev.conversationId || rev.thirdPartyReference
      });

      rev.lastQueriedAt = new Date();
      rev.responseCode = statusResult.responseCode || rev.responseCode;
      rev.responseDesc = statusResult.responseDesc || rev.responseDesc;
      rev.transactionStatus = statusResult.transactionStatus || rev.transactionStatus;

      if (statusResult.querySucceeded && statusResult.mappedState === PAYMENT_STATES.COMPLETED) {
        rev.status = 'COMPLETED';
        rev.completedAt = new Date();
        await rev.save();
        const payment = await Payment.findById(rev.payment);
        if (payment) {
          await applyReversalFinancialAdjustment(payment, rev, io);
        }
      } else if (
        statusResult.querySucceeded &&
        [PAYMENT_STATES.CANCELLED, PAYMENT_STATES.EXPIRED, PAYMENT_STATES.FAILED].includes(statusResult.mappedState)
      ) {
        rev.status = 'FAILED';
        await rev.save();
        await transitionPaymentState({
          paymentId: rev.payment,
          allowedFromStates: [PAYMENT_STATES.REVERSAL_PENDING],
          toState: PAYMENT_STATES.COMPLETED,
          reason: `Reversão não concluída (${statusResult.transactionStatus})`,
          source: 'reconciliation',
          responseCode: statusResult.responseCode
        });
      } else {
        await rev.save();
      }
    } catch (err) {
      await recordPaymentLog({
        paymentId: rev.payment,
        reversalId: rev._id,
        operation: 'reconciliation',
        direction: 'internal',
        reference: rev.thirdPartyReference,
        success: false,
        errorMessage: err.message
      });
    }
  }

  // Reconcile expired auctions whose guarantees haven't been released yet
  const now = new Date();
  const expiredAuctions = await Auction.find({
    endTime: { $lt: now },
    status: 'active'
  }).limit(50);

  for (const auction of expiredAuctions) {
    const highestBid = await Bid.findOne({ auction: auction._id }).sort('-amount');
    auction.status = 'finished';
    if (highestBid) {
      auction.winner = highestBid.user;
    }
    await auction.save();
    await releaseAuctionGuarantees(auction, highestBid ? highestBid.user : null, io);
    summary.finalizedAuctions += 1;
  }

  return summary;
};

module.exports = {
  generateLedgerRef,
  fulfillSuccessfulPayment,
  applyReversalFinancialAdjustment,
  reconcileSinglePayment,
  reconcilePendingPayments
};

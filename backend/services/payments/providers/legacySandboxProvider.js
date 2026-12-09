const axios = require('axios');
const crypto = require('crypto');
const { recordPaymentLog } = require('../paymentAuditLogger');
const { PAYMENT_STATES } = require('../paymentStateMachine');

// Legacy RSA token encryption for IPG v1x sandbox compatibility
const getLegacyBearerToken = (apiKey, publicKeyPem) => {
  if (!publicKeyPem) return apiKey;
  try {
    const formattedKey = publicKeyPem.replace(/\\n/g, '\n');
    const buffer = Buffer.from(apiKey, 'utf8');
    const encrypted = crypto.publicEncrypt(
      {
        key: formattedKey,
        padding: crypto.constants.RSA_PKCS1_PADDING
      },
      buffer
    );
    return encrypted.toString('base64');
  } catch (err) {
    console.error('Legacy RSA Token Encryption Notice:', err.message);
    return apiKey;
  }
};

const initiateC2bPayment = async ({
  paymentId,
  transactionReference,
  thirdPartyReference,
  amount,
  customerMsisdn
}) => {
  const apiKey = process.env.MPESA_API_KEY;
  const publicKey = process.env.MPESA_PUBLIC_KEY;
  const c2bUrl = process.env.MPESA_C2B_URL;
  const shortcode = process.env.MPESA_SERVICE_PROVIDER_CODE;

  // If legacy IPG v1x URL/key is configured, attempt the legacy call cleanly without swallowing silently in logs
  if (apiKey && c2bUrl && shortcode) {
    const bearerToken = getLegacyBearerToken(apiKey, publicKey);
    const startedAt = Date.now();
    try {
      const res = await axios.post(
        c2bUrl,
        {
          input_TransactionReference: transactionReference,
          input_CustomerMSISDN: customerMsisdn,
          input_Amount: String(amount),
          input_ThirdPartyReference: thirdPartyReference,
          input_ServiceProviderCode: shortcode
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${bearerToken}`
          },
          timeout: 8000
        }
      );

      await recordPaymentLog({
        paymentId,
        provider: 'legacy_v1x_sandbox',
        environment: 'sandbox',
        operation: 'c2b_initiate',
        direction: 'outbound',
        reference: thirdPartyReference,
        httpStatus: res.status,
        responseCode: res.data?.output_ResponseCode || null,
        success: true,
        requestPayload: {
          input_TransactionReference: transactionReference,
          input_CustomerMSISDN: customerMsisdn,
          input_Amount: String(amount),
          input_ThirdPartyReference: thirdPartyReference,
          input_ServiceProviderCode: shortcode
        },
        responsePayload: res.data,
        durationMs: Date.now() - startedAt
      });

      return {
        outcome: 'PENDING',
        httpStatus: res.status,
        responseCode: res.data?.output_ResponseCode || 'INS-0',
        responseDesc: res.data?.output_ResponseDesc || 'Legacy Sandbox Request Dispatched',
        conversationId: res.data?.output_ConversationID || null,
        transactionId: res.data?.output_TransactionID || null,
        raw: res.data
      };
    } catch (err) {
      await recordPaymentLog({
        paymentId,
        provider: 'legacy_v1x_sandbox',
        environment: 'sandbox',
        operation: 'c2b_initiate',
        direction: 'outbound',
        reference: thirdPartyReference,
        httpStatus: err.response?.status || null,
        responseCode: err.response?.data?.output_ResponseCode || null,
        success: false,
        errorMessage: err.message,
        responsePayload: err.response?.data || null,
        durationMs: Date.now() - startedAt
      });
    }
  }

  // Local non-production sandbox simulation fallback (never auto-completes payment!)
  return {
    outcome: 'PENDING',
    httpStatus: 200,
    responseCode: 'SANDBOX-SIM',
    responseDesc: 'Legacy Sandbox Simulation Mode Active (aguarda confirmação)',
    conversationId: null,
    transactionId: null,
    raw: { mode: 'legacy_v1x_sandbox' }
  };
};

const queryTransactionStatus = async () => {
  return {
    querySucceeded: false,
    mappedState: PAYMENT_STATES.PENDING,
    responseCode: 'LEGACY-UNSUPPORTED',
    responseDesc: 'Consulta de estado remota não disponível no modo legado sandbox.',
    transactionStatus: 'N/A',
    conversationId: null,
    raw: null
  };
};

module.exports = {
  name: 'legacy_v1x_sandbox',
  initiateC2bPayment,
  queryTransactionStatus
};

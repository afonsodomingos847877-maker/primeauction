const PaymentLog = require('../../models/PaymentLog');

const SENSITIVE_KEYS = new Set([
  'client_secret',
  'clientSecret',
  'access_token',
  'accessToken',
  'authorization',
  'Authorization',
  'input_SecurityCredential',
  'securityCredential',
  'pin',
  'password',
  'apiKey'
]);

const maskPhone = (val) => {
  if (typeof val !== 'string') return val;
  const digits = val.replace(/\D/g, '');
  if (digits.length < 7) return '***';
  return `${digits.slice(0, 5)}***${digits.slice(-2)}`;
};

const sanitizeValue = (value, key = '') => {
  if (value === null || value === undefined) return value;

  if (SENSITIVE_KEYS.has(key)) {
    return '[REDACTED]';
  }

  if (key === 'input_CustomerMSISDN' || key === 'phoneNumber') {
    return maskPhone(String(value));
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item));
  }

  if (typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = sanitizeValue(v, k);
    }
    return out;
  }

  return value;
};

const recordPaymentLog = async ({
  paymentId = null,
  reversalId = null,
  provider = 'mpesa_open_api_v2',
  environment = 'sandbox',
  operation,
  direction = 'outbound',
  reference = null,
  conversationId = null,
  httpStatus = null,
  responseCode = null,
  success = false,
  requestPayload = null,
  responsePayload = null,
  errorMessage = null,
  durationMs = null
}) => {
  try {
    await PaymentLog.create({
      payment: paymentId,
      reversal: reversalId,
      provider,
      environment,
      operation,
      direction,
      reference,
      conversationId,
      httpStatus,
      responseCode,
      success,
      requestPayload: sanitizeValue(requestPayload),
      responsePayload: sanitizeValue(responsePayload),
      errorMessage,
      durationMs
    });
  } catch (err) {
    // Audit logging must not crash business transactions, but should be reported
    console.error('[PaymentAuditLogger] Failed to write PaymentLog:', err.message);
  }
};

module.exports = {
  sanitizeValue,
  recordPaymentLog
};

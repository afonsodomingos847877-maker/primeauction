const { assertOpenApiC2bConfig } = require('./mpesaConfig');
const { mpesaAuthorizedRequest } = require('./mpesaHttpClient');

/**
 * API 02 — C2B Payment (Single Stage)
 * Endpoint: POST /ipg/v2x/c2bPayment/singleStage/
 *
 * IMPORTANT: A positive initial response ONLY indicates the payment request was
 * accepted for customer authorization on the mobile handset. It MUST NOT mark
 * the payment as COMPLETED.
 */
const initiateC2bPayment = async ({
  paymentId,
  transactionReference,
  thirdPartyReference,
  amount,
  customerMsisdn
}) => {
  const cfg = assertOpenApiC2bConfig();

  const payload = {
    input_TransactionReference: transactionReference,
    input_Amount: String(amount),
    input_ThirdPartyReference: thirdPartyReference,
    input_ServiceProviderCode: cfg.serviceProviderCode,
    input_CustomerMSISDN: customerMsisdn
  };

  const result = await mpesaAuthorizedRequest({
    method: 'POST',
    path: '/ipg/v2x/c2bPayment/singleStage/',
    data: payload,
    operation: 'c2b_initiate',
    paymentId,
    reference: thirdPartyReference
  });

  const body = result.data || {};
  const responseCode = body.output_ResponseCode || null;
  const responseDesc = body.output_ResponseDesc || result.errorMessage || null;
  const conversationId = body.output_ConversationID || null;
  const transactionId = body.output_TransactionID || null;

  // Determine initial outcome without ever assuming final settlement:
  // If request succeeded at HTTP level and provider returned an accepted code (or ConversationID without explicit error)
  let outcome = 'FAILED';
  if (result.isNetworkOrTimeout) {
    // Ambiguous network/timeout: keep UNKNOWN so Query Transaction Status can reconcile
    outcome = 'UNKNOWN';
  } else if (result.ok && (!responseCode || responseCode === 'INS-0' || responseCode === '0')) {
    outcome = 'PENDING';
  } else if (result.httpStatus && result.httpStatus >= 500) {
    outcome = 'UNKNOWN';
  }

  return {
    outcome,
    httpStatus: result.httpStatus,
    responseCode,
    responseDesc,
    conversationId,
    transactionId,
    raw: body
  };
};

module.exports = {
  initiateC2bPayment
};

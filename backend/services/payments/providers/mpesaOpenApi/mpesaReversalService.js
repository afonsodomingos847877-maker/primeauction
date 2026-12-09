const { assertOpenApiReversalConfig } = require('./mpesaConfig');
const { mpesaAuthorizedRequest } = require('./mpesaHttpClient');

/**
 * API 04 — Reversal
 * Endpoint: PUT /ipg/v2x/reversal/
 *
 * Returns funds from the service provider back to the customer wallet that
 * initiated the original transaction. Requires administrative authorization.
 */
const reverseTransaction = async ({
  paymentId,
  reversalId,
  originalTransactionId,
  thirdPartyReference,
  reversalAmount = null
}) => {
  const cfg = assertOpenApiReversalConfig();

  if (!cfg.enableReversals) {
    throw new Error('As reversões M-Pesa Open API estão desactivadas nesta configuração (MPESA_ENABLE_REVERSALS != true).');
  }

  const payload = {
    input_TransactionID: originalTransactionId,
    input_SecurityCredential: cfg.securityCredential,
    input_InitiatorIdentifier: cfg.initiatorIdentifier,
    input_ThirdPartyReference: thirdPartyReference,
    input_ServiceProviderCode: cfg.serviceProviderCode
  };

  if (reversalAmount !== null && reversalAmount !== undefined) {
    payload.input_ReversalAmount = String(reversalAmount);
  }

  const result = await mpesaAuthorizedRequest({
    method: 'PUT',
    path: '/ipg/v2x/reversal/',
    data: payload,
    operation: 'reversal',
    paymentId,
    reversalId,
    reference: thirdPartyReference
  });

  const body = result.data || {};
  const responseCode = body.output_ResponseCode || null;
  const responseDesc = body.output_ResponseDesc || result.errorMessage || null;
  const conversationId = body.output_ConversationID || null;
  const reversalTransactionId = body.output_TransactionID || null;

  let outcome = 'FAILED';
  if (result.isNetworkOrTimeout || (result.httpStatus && result.httpStatus >= 500)) {
    outcome = 'UNKNOWN';
  } else if (result.ok && (!responseCode || responseCode === 'INS-0' || responseCode === '0')) {
    outcome = 'PENDING_CONFIRMATION';
  }

  return {
    outcome,
    httpStatus: result.httpStatus,
    responseCode,
    responseDesc,
    conversationId,
    reversalTransactionId,
    raw: body
  };
};

module.exports = {
  reverseTransaction
};

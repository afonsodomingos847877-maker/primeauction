const { assertOpenApiC2bConfig } = require('./mpesaConfig');
const { mpesaAuthorizedRequest } = require('./mpesaHttpClient');
const { PAYMENT_STATES } = require('../../paymentStateMachine');

/**
 * API 03 — Query Transaction Status
 * Endpoint: GET /ipg/v2x/queryTransactionStatus/
 *
 * Interprets output_ResponseCode (query call result) SEPARATELY from
 * output_ResponseTransactionStatus (Completed | Cancelled | Expired | N/A).
 */
const mapTransactionStatusToInternalState = (txStatus) => {
  if (!txStatus) return null;
  const normalized = String(txStatus).trim().toLowerCase();
  if (normalized === 'completed') return PAYMENT_STATES.COMPLETED;
  if (normalized === 'cancelled' || normalized === 'canceled') return PAYMENT_STATES.CANCELLED;
  if (normalized === 'expired') return PAYMENT_STATES.EXPIRED;
  if (normalized === 'n/a' || normalized === 'na') return PAYMENT_STATES.PENDING;
  return null;
};

const queryTransactionStatus = async ({
  paymentId = null,
  reversalId = null,
  thirdPartyReference,
  queryReference
}) => {
  const cfg = assertOpenApiC2bConfig();

  const params = {
    input_ThirdPartyReference: thirdPartyReference,
    input_QueryReference: queryReference,
    input_ServiceProviderCode: cfg.serviceProviderCode
  };

  const result = await mpesaAuthorizedRequest({
    method: 'GET',
    path: '/ipg/v2x/queryTransactionStatus/',
    params,
    operation: 'query_status',
    paymentId,
    reversalId,
    reference: thirdPartyReference
  });

  const body = result.data || {};
  const responseCode = body.output_ResponseCode || null;
  const responseDesc = body.output_ResponseDesc || result.errorMessage || null;
  const transactionStatus = body.output_ResponseTransactionStatus || null;
  const conversationId = body.output_ConversationID || null;

  if (!result.ok) {
    // Query failure must NOT mark the payment as paid or failed
    return {
      querySucceeded: false,
      mappedState: PAYMENT_STATES.UNKNOWN,
      responseCode,
      responseDesc,
      transactionStatus,
      conversationId,
      raw: body
    };
  }

  const mappedState = mapTransactionStatusToInternalState(transactionStatus) || PAYMENT_STATES.UNKNOWN;

  return {
    querySucceeded: true,
    mappedState,
    responseCode,
    responseDesc,
    transactionStatus,
    conversationId,
    raw: body
  };
};

module.exports = {
  queryTransactionStatus,
  mapTransactionStatusToInternalState
};

const { assertOpenApiC2bConfig } = require('./mpesaConfig');
const { mpesaAuthorizedRequest } = require('./mpesaHttpClient');

/**
 * API 05 — Query Customer Masked Name
 * Endpoint: GET /ipg/v2x/queryCustomerName/
 *
 * Complementary UX check only (when enabled & authorized by Vodacom).
 * Must NEVER be used as authentication or payment confirmation.
 */
const queryCustomerMaskedName = async ({
  customerMsisdn,
  thirdPartyReference
}) => {
  const cfg = assertOpenApiC2bConfig();

  if (!cfg.enableCustomerNameQuery) {
    throw new Error('Consulta de nome M-Pesa não está activada nesta conta.');
  }

  const result = await mpesaAuthorizedRequest({
    method: 'GET',
    path: '/ipg/v2x/queryCustomerName/',
    params: {
      input_CustomerMSISDN: customerMsisdn,
      input_ServiceProviderCode: cfg.serviceProviderCode,
      input_ThirdPartyReference: thirdPartyReference
    },
    operation: 'query_customer_name',
    reference: thirdPartyReference
  });

  const body = result.data || {};
  return {
    ok: result.ok && Boolean(body.output_CustomerName),
    responseCode: body.output_ResponseCode || null,
    responseDesc: body.output_ResponseDesc || result.errorMessage || null,
    customerName: body.output_CustomerName || null,
    conversationId: body.output_ConversationID || null,
    thirdPartyReference: body.output_ThirdPartyReference || thirdPartyReference
  };
};

module.exports = {
  queryCustomerMaskedName
};

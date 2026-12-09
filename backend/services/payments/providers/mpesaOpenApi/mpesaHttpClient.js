const axios = require('axios');
const { getMpesaOpenApiConfig } = require('./mpesaConfig');
const { getAccessToken, invalidateToken } = require('./mpesaOAuthService');
const { recordPaymentLog } = require('../../paymentAuditLogger');

/**
 * Executes an authenticated M-Pesa Open API v2x request with automatic OAuth token
 * injection, single retry on HTTP 401, and structured PaymentLog auditing.
 */
const mpesaAuthorizedRequest = async ({
  method,
  path,
  data = undefined,
  params = undefined,
  operation,
  paymentId = null,
  reversalId = null,
  reference = null
}) => {
  const cfg = getMpesaOpenApiConfig();
  const url = `${cfg.ipgBaseUrl}${path}`;
  const startedAt = Date.now();

  const execute = async (forceRefresh = false) => {
    const token = await getAccessToken(forceRefresh);
    return axios({
      method,
      url,
      data,
      params,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      timeout: cfg.timeoutMs
    });
  };

  try {
    let response;
    try {
      response = await execute(false);
    } catch (err) {
      if (err.response?.status === 401) {
        invalidateToken(cfg);
        response = await execute(true);
      } else {
        throw err;
      }
    }

    const resData = response.data || {};
    await recordPaymentLog({
      paymentId,
      reversalId,
      provider: 'mpesa_open_api_v2',
      environment: cfg.environment,
      operation,
      direction: 'outbound',
      reference,
      conversationId: resData.output_ConversationID || null,
      httpStatus: response.status,
      responseCode: resData.output_ResponseCode || null,
      success: true,
      requestPayload: data || params || null,
      responsePayload: resData,
      durationMs: Date.now() - startedAt
    });

    return {
      ok: true,
      httpStatus: response.status,
      data: resData
    };
  } catch (err) {
    const httpStatus = err.response?.status || null;
    const resData = err.response?.data || null;

    await recordPaymentLog({
      paymentId,
      reversalId,
      provider: 'mpesa_open_api_v2',
      environment: cfg.environment,
      operation,
      direction: 'outbound',
      reference,
      conversationId: resData?.output_ConversationID || null,
      httpStatus,
      responseCode: resData?.output_ResponseCode || null,
      success: false,
      requestPayload: data || params || null,
      responsePayload: resData,
      errorMessage: err.message,
      durationMs: Date.now() - startedAt
    });

    return {
      ok: false,
      httpStatus,
      data: resData,
      errorMessage: resData?.output_ResponseDesc || err.message,
      isNetworkOrTimeout: !err.response
    };
  }
};

module.exports = {
  mpesaAuthorizedRequest
};

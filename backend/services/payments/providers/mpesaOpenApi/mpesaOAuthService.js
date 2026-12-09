const axios = require('axios');
const { getMpesaOpenApiConfig } = require('./mpesaConfig');
const { recordPaymentLog } = require('../../paymentAuditLogger');

// In-memory token cache keyed by environment + clientId
const tokenCache = new Map();
const inflightRequests = new Map();

const TOKEN_SAFETY_BUFFER_MS = 30 * 1000;

const getCacheKey = (cfg) => `${cfg.environment}:${cfg.clientId}`;

const invalidateToken = (cfg = getMpesaOpenApiConfig()) => {
  tokenCache.delete(getCacheKey(cfg));
};

const fetchFreshToken = async (cfg) => {
  const startedAt = Date.now();
  const url = `${cfg.authBaseUrl}/auth/oauth2/token`;

  const body = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: cfg.clientId,
    client_secret: cfg.clientSecret
  }).toString();

  try {
    const response = await axios.post(url, body, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json'
      },
      timeout: cfg.timeoutMs
    });

    const data = response.data || {};
    if (!data.access_token) {
      throw new Error('Resposta OAuth 2.0 M-Pesa sem access_token.');
    }

    const expiresInSec = Number(data.expires_in) || 3600;
    const expiresAt = Date.now() + Math.max(expiresInSec * 1000 - TOKEN_SAFETY_BUFFER_MS, 5000);

    tokenCache.set(getCacheKey(cfg), {
      accessToken: data.access_token,
      tokenType: data.token_type || 'Bearer',
      expiresAt
    });

    await recordPaymentLog({
      provider: 'mpesa_open_api_v2',
      environment: cfg.environment,
      operation: 'oauth_token',
      direction: 'outbound',
      httpStatus: response.status,
      success: true,
      requestPayload: { grant_type: 'client_credentials', client_id: cfg.clientId },
      responsePayload: { token_type: data.token_type || 'Bearer', expires_in: expiresInSec },
      durationMs: Date.now() - startedAt
    });

    return data.access_token;
  } catch (err) {
    const httpStatus = err.response?.status || null;
    await recordPaymentLog({
      provider: 'mpesa_open_api_v2',
      environment: cfg.environment,
      operation: 'oauth_token',
      direction: 'outbound',
      httpStatus,
      success: false,
      requestPayload: { grant_type: 'client_credentials', client_id: cfg.clientId },
      responsePayload: err.response?.data || null,
      errorMessage: err.message,
      durationMs: Date.now() - startedAt
    });

    throw new Error(`Falha na autenticação OAuth 2.0 M-Pesa: ${err.response?.data?.error_description || err.message}`);
  }
};

const getAccessToken = async (forceRefresh = false) => {
  const cfg = getMpesaOpenApiConfig();
  if (!cfg.clientId || !cfg.clientSecret) {
    throw new Error('Credenciais OAuth M-Pesa (MPESA_CLIENT_ID / MPESA_CLIENT_SECRET) não configuradas.');
  }

  const key = getCacheKey(cfg);

  if (!forceRefresh) {
    const cached = tokenCache.get(key);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.accessToken;
    }
  } else {
    invalidateToken(cfg);
  }

  if (inflightRequests.has(key)) {
    return inflightRequests.get(key);
  }

  const promise = fetchFreshToken(cfg).finally(() => {
    inflightRequests.delete(key);
  });

  inflightRequests.set(key, promise);
  return promise;
};

module.exports = {
  getAccessToken,
  invalidateToken
};

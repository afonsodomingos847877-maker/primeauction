const ENVIRONMENT_URLS = Object.freeze({
  sandbox: {
    authBaseUrl: 'https://api.sandbox.vm.co.mz',
    ipgBaseUrl: 'https://api.sandbox.vm.co.mz:443/sandbox'
  },
  staging: {
    authBaseUrl: 'https://api.sandbox.vm.co.mz',
    ipgBaseUrl: 'https://api.sandbox.vm.co.mz:443/staging'
  },
  production: {
    authBaseUrl: 'https://api.vm.co.mz',
    ipgBaseUrl: 'https://api.vm.co.mz:443/production'
  }
});

const getMpesaEnvironment = () => {
  const raw = (process.env.MPESA_ENV || 'sandbox').toLowerCase().trim();
  if (ENVIRONMENT_URLS[raw]) return raw;
  return 'sandbox';
};

const getMpesaOpenApiConfig = () => {
  const environment = getMpesaEnvironment();
  const urls = ENVIRONMENT_URLS[environment];

  return {
    environment,
    authBaseUrl: process.env.MPESA_OAUTH_BASE_URL || urls.authBaseUrl,
    ipgBaseUrl: process.env.MPESA_IPG_BASE_URL || urls.ipgBaseUrl,
    clientId: process.env.MPESA_CLIENT_ID || '',
    clientSecret: process.env.MPESA_CLIENT_SECRET || '',
    serviceProviderCode: process.env.MPESA_SERVICE_PROVIDER_CODE || '',
    initiatorIdentifier: process.env.MPESA_INITIATOR_IDENTIFIER || '',
    securityCredential: process.env.MPESA_SECURITY_CREDENTIAL || '',
    webhookSecret: process.env.MPESA_WEBHOOK_SECRET || '',
    enableCustomerNameQuery: String(process.env.MPESA_ENABLE_CUSTOMER_NAME_QUERY).toLowerCase() === 'true',
    enableReversals: String(process.env.MPESA_ENABLE_REVERSALS).toLowerCase() === 'true',
    timeoutMs: Number(process.env.MPESA_TIMEOUT_MS) || 15000
  };
};

const hasOpenApiOAuthCredentials = () => {
  const cfg = getMpesaOpenApiConfig();
  return Boolean(cfg.clientId && cfg.clientSecret && cfg.serviceProviderCode);
};

const assertOpenApiC2bConfig = () => {
  const cfg = getMpesaOpenApiConfig();
  const missing = [];
  if (!cfg.clientId) missing.push('MPESA_CLIENT_ID');
  if (!cfg.clientSecret) missing.push('MPESA_CLIENT_SECRET');
  if (!cfg.serviceProviderCode) missing.push('MPESA_SERVICE_PROVIDER_CODE');
  if (missing.length > 0) {
    throw new Error(`Configuração M-Pesa Open API incompleta. Variáveis em falta: ${missing.join(', ')}`);
  }
  return cfg;
};

const assertOpenApiReversalConfig = () => {
  const cfg = assertOpenApiC2bConfig();
  const missing = [];
  if (!cfg.initiatorIdentifier) missing.push('MPESA_INITIATOR_IDENTIFIER');
  if (!cfg.securityCredential) missing.push('MPESA_SECURITY_CREDENTIAL');
  if (missing.length > 0) {
    throw new Error(`Configuração M-Pesa Reversal incompleta. Variáveis em falta: ${missing.join(', ')}`);
  }
  return cfg;
};

module.exports = {
  ENVIRONMENT_URLS,
  getMpesaEnvironment,
  getMpesaOpenApiConfig,
  hasOpenApiOAuthCredentials,
  assertOpenApiC2bConfig,
  assertOpenApiReversalConfig
};

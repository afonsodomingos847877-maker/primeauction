const mpesaOpenApiProvider = require('./providers/mpesaOpenApi');
const legacySandboxProvider = require('./providers/legacySandboxProvider');
const { hasOpenApiOAuthCredentials, getMpesaOpenApiConfig } = require('./providers/mpesaOpenApi/mpesaConfig');

const getActiveProviderName = () => {
  const forced = (process.env.PAYMENT_PROVIDER || '').trim().toLowerCase();
  if (forced === 'mpesa_open_api_v2' || forced === 'mpesa_v2') {
    return 'mpesa_open_api_v2';
  }
  if (forced === 'legacy_v1x_sandbox' || forced === 'legacy_sandbox') {
    return 'legacy_v1x_sandbox';
  }

  if (hasOpenApiOAuthCredentials()) {
    return 'mpesa_open_api_v2';
  }

  return 'legacy_v1x_sandbox';
};

const getPaymentProvider = (providerName = null) => {
  const target = providerName || getActiveProviderName();
  if (target === 'mpesa_open_api_v2') {
    return mpesaOpenApiProvider;
  }
  return legacySandboxProvider;
};

const isSimulationAllowed = () => {
  const providerName = getActiveProviderName();
  if (providerName !== 'legacy_v1x_sandbox') {
    return false;
  }
  if (process.env.NODE_ENV === 'production') {
    return String(process.env.ALLOW_LEGACY_PAYMENT_SIMULATION).toLowerCase() === 'true';
  }
  return true;
};

const getPublicPaymentCapabilities = () => {
  const providerName = getActiveProviderName();
  const cfg = getMpesaOpenApiConfig();
  return {
    provider: providerName,
    environment: cfg.environment,
    simulationAllowed: isSimulationAllowed(),
    customerNameQueryEnabled: providerName === 'mpesa_open_api_v2' && cfg.enableCustomerNameQuery,
    reversalsEnabled: providerName === 'mpesa_open_api_v2' && cfg.enableReversals
  };
};

module.exports = {
  getActiveProviderName,
  getPaymentProvider,
  isSimulationAllowed,
  getPublicPaymentCapabilities
};

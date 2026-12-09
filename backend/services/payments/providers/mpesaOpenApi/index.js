const { getMpesaOpenApiConfig } = require('./mpesaConfig');
const { initiateC2bPayment } = require('./mpesaC2bService');
const { queryTransactionStatus } = require('./mpesaStatusService');
const { reverseTransaction } = require('./mpesaReversalService');
const { queryCustomerMaskedName } = require('./mpesaCustomerService');

module.exports = {
  name: 'mpesa_open_api_v2',
  getConfig: getMpesaOpenApiConfig,
  initiateC2bPayment,
  queryTransactionStatus,
  reverseTransaction,
  queryCustomerMaskedName
};

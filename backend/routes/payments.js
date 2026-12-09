const express = require('express');
const {
  getPaymentConfig,
  initiateMpesaPayment,
  getPaymentStatus,
  confirmMpesaPayment,
  queryMpesaCustomerName,
  reverseMpesaPayment,
  getPaymentReversals,
  reconcilePendingEndpoint,
  handleMpesaCallback,
  getUserPayments,
  getPaymentReceipt,
  getAllPayments,
  getPaymentLogs
} = require('../controllers/paymentController');
const { protect, authorize, optionalAuth } = require('../middlewares/auth');
const { createRateLimiter } = require('../middlewares/rateLimiter');

const router = express.Router();

const initiateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 10,
  keyPrefix: 'mpesa-init',
  message: 'Demasiadas tentativas de pagamento. Aguarde um minuto.'
});

const statusLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 40,
  keyPrefix: 'mpesa-status',
  message: 'Limite de consultas de estado atingido. Aguarde alguns segundos.'
});

const callbackLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 120,
  keyPrefix: 'mpesa-callback'
});

// Public Webhook callback endpoint from Vodacom M-Pesa IPG servers
router.post('/mpesa/callback', callbackLimiter, handleMpesaCallback);

// Cron / Admin reconciliation endpoint (supports x-cron-secret OR Admin JWT)
router.post('/reconcile-pending', optionalAuth, reconcilePendingEndpoint);

// Protected user routes below
router.use(protect);

router.get('/config', getPaymentConfig);
router.post('/mpesa/initiate', initiateLimiter, initiateMpesaPayment);
router.post('/mpesa/confirm', initiateLimiter, confirmMpesaPayment);
router.post('/mpesa/customer-name', initiateLimiter, queryMpesaCustomerName);
router.get('/my-payments', getUserPayments);
router.get('/receipt/:id', getPaymentReceipt);
router.get('/:id/status', statusLimiter, getPaymentStatus);

// Admin routes
router.get('/all', authorize('admin'), getAllPayments);
router.get('/reversals', authorize('admin'), getPaymentReversals);
router.get('/logs', authorize('admin'), getPaymentLogs);
router.post('/:id/reverse', authorize('admin'), reverseMpesaPayment);

module.exports = router;

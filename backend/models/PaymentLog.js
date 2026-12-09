const mongoose = require('mongoose');

const paymentLogSchema = new mongoose.Schema({
  payment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payment',
    default: null,
    index: true
  },
  reversal: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PaymentReversal',
    default: null,
    index: true
  },
  provider: {
    type: String,
    default: 'mpesa_open_api_v2'
  },
  environment: {
    type: String,
    default: 'sandbox'
  },
  operation: {
    type: String,
    enum: [
      'oauth_token',
      'c2b_initiate',
      'query_status',
      'reversal',
      'query_customer_name',
      'webhook_callback',
      'state_transition',
      'reconciliation'
    ],
    required: true,
    index: true
  },
  direction: {
    type: String,
    enum: ['outbound', 'inbound', 'internal'],
    default: 'outbound'
  },
  reference: {
    type: String,
    default: null,
    index: true
  },
  conversationId: {
    type: String,
    default: null
  },
  httpStatus: {
    type: Number,
    default: null
  },
  responseCode: {
    type: String,
    default: null
  },
  success: {
    type: Boolean,
    default: false
  },
  requestPayload: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  responsePayload: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  errorMessage: {
    type: String,
    default: null
  },
  durationMs: {
    type: Number,
    default: null
  }
}, {
  timestamps: true
});

paymentLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('PaymentLog', paymentLogSchema);

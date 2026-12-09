const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  auction: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Auction',
    required: true
  },
  amount: {
    type: Number,
    required: [true, 'Please provide payment amount']
  },
  phoneNumber: {
    type: String,
    required: [true, 'Please provide M-Pesa phone number'],
    trim: true
  },
  mpesaTransactionId: {
    type: String,
    required: false,
    unique: true,
    sparse: true,
    default: undefined
  },
  reference: {
    type: String,
    required: true,
    index: true
  },
  thirdPartyReference: {
    type: String,
    unique: true,
    sparse: true,
    index: true
  },
  transactionReference: {
    type: String,
    index: true,
    default: null
  },
  conversationId: {
    type: String,
    index: true,
    default: null
  },
  providerTransactionId: {
    type: String,
    index: true,
    default: null
  },
  provider: {
    type: String,
    enum: ['legacy_v1x_sandbox', 'mpesa_open_api_v2'],
    default: 'legacy_v1x_sandbox'
  },
  environment: {
    type: String,
    enum: ['sandbox', 'staging', 'production'],
    default: 'sandbox'
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'cancelled', 'expired', 'reversed', 'partially_reversed'],
    default: 'pending'
  },
  internalState: {
    type: String,
    enum: [
      'INITIATED',
      'PENDING',
      'PROCESSING',
      'COMPLETED',
      'FAILED',
      'CANCELLED',
      'EXPIRED',
      'REVERSAL_PENDING',
      'REVERSED',
      'PARTIALLY_REVERSED',
      'UNKNOWN'
    ],
    default: 'PENDING',
    index: true
  },
  providerResponseCode: {
    type: String,
    default: null
  },
  providerResponseDesc: {
    type: String,
    default: null
  },
  providerTransactionStatus: {
    type: String,
    default: null
  },
  reversedAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  lastStatusQueryAt: {
    type: Date,
    default: null
  },
  expiresAt: {
    type: Date,
    default: null
  },
  statusHistory: {
    type: [{
      fromState: { type: String, default: null },
      toState: { type: String, required: true },
      reason: { type: String, default: null },
      source: { type: String, default: 'system' },
      actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
      responseCode: { type: String, default: null },
      timestamp: { type: Date, default: Date.now }
    }],
    default: []
  },
  paymentMethod: {
    type: String,
    default: 'M-Pesa (Vodacom)'
  },
  type: {
    type: String,
    enum: ['participation_fee', 'auction_settlement'],
    default: 'participation_fee'
  },
  initialBidAmount: {
    type: Number,
    default: null
  },
  completedAt: {
    type: Date
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Payment', paymentSchema);

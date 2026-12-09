const mongoose = require('mongoose');

const paymentReversalSchema = new mongoose.Schema({
  payment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payment',
    required: true,
    index: true
  },
  requestedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  originalTransactionId: {
    type: String,
    required: true
  },
  thirdPartyReference: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  amount: {
    type: Number,
    required: true,
    min: [0.01, 'O montante de reversão deve ser superior a zero']
  },
  isPartial: {
    type: Boolean,
    default: false
  },
  reason: {
    type: String,
    required: [true, 'O motivo da reversão é obrigatório'],
    trim: true,
    maxlength: 500
  },
  status: {
    type: String,
    enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'UNKNOWN'],
    default: 'PENDING',
    index: true
  },
  reversalTransactionId: {
    type: String,
    default: null
  },
  conversationId: {
    type: String,
    default: null
  },
  responseCode: {
    type: String,
    default: null
  },
  responseDesc: {
    type: String,
    default: null
  },
  transactionStatus: {
    type: String,
    default: null
  },
  lastQueriedAt: {
    type: Date,
    default: null
  },
  completedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

paymentReversalSchema.index({ createdAt: -1 });

module.exports = mongoose.model('PaymentReversal', paymentReversalSchema);

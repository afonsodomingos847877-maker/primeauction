const Payment = require('../../models/Payment');

const PAYMENT_STATES = Object.freeze({
  INITIATED: 'INITIATED',
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  CANCELLED: 'CANCELLED',
  EXPIRED: 'EXPIRED',
  REVERSAL_PENDING: 'REVERSAL_PENDING',
  REVERSED: 'REVERSED',
  PARTIALLY_REVERSED: 'PARTIALLY_REVERSED',
  UNKNOWN: 'UNKNOWN'
});

const ALLOWED_TRANSITIONS = Object.freeze({
  [PAYMENT_STATES.INITIATED]: [
    PAYMENT_STATES.PENDING,
    PAYMENT_STATES.PROCESSING,
    PAYMENT_STATES.FAILED,
    PAYMENT_STATES.CANCELLED,
    PAYMENT_STATES.EXPIRED,
    PAYMENT_STATES.UNKNOWN
  ],
  [PAYMENT_STATES.PENDING]: [
    PAYMENT_STATES.PROCESSING,
    PAYMENT_STATES.COMPLETED,
    PAYMENT_STATES.FAILED,
    PAYMENT_STATES.CANCELLED,
    PAYMENT_STATES.EXPIRED,
    PAYMENT_STATES.UNKNOWN
  ],
  [PAYMENT_STATES.PROCESSING]: [
    PAYMENT_STATES.PENDING,
    PAYMENT_STATES.COMPLETED,
    PAYMENT_STATES.FAILED,
    PAYMENT_STATES.CANCELLED,
    PAYMENT_STATES.EXPIRED,
    PAYMENT_STATES.UNKNOWN
  ],
  [PAYMENT_STATES.UNKNOWN]: [
    PAYMENT_STATES.PENDING,
    PAYMENT_STATES.PROCESSING,
    PAYMENT_STATES.COMPLETED,
    PAYMENT_STATES.FAILED,
    PAYMENT_STATES.CANCELLED,
    PAYMENT_STATES.EXPIRED
  ],
  [PAYMENT_STATES.COMPLETED]: [
    PAYMENT_STATES.REVERSAL_PENDING
  ],
  [PAYMENT_STATES.REVERSAL_PENDING]: [
    PAYMENT_STATES.REVERSED,
    PAYMENT_STATES.PARTIALLY_REVERSED,
    PAYMENT_STATES.COMPLETED // Reverts to COMPLETED only if reversal failed before settlement
  ],
  [PAYMENT_STATES.PARTIALLY_REVERSED]: [
    PAYMENT_STATES.REVERSAL_PENDING
  ],
  [PAYMENT_STATES.FAILED]: [],
  [PAYMENT_STATES.CANCELLED]: [],
  [PAYMENT_STATES.EXPIRED]: [],
  [PAYMENT_STATES.REVERSED]: []
});

const mapInternalToLegacyStatus = (internalState) => {
  switch (internalState) {
    case PAYMENT_STATES.COMPLETED:
    case PAYMENT_STATES.REVERSAL_PENDING:
      return 'completed';
    case PAYMENT_STATES.FAILED:
      return 'failed';
    case PAYMENT_STATES.CANCELLED:
      return 'cancelled';
    case PAYMENT_STATES.EXPIRED:
      return 'expired';
    case PAYMENT_STATES.REVERSED:
      return 'reversed';
    case PAYMENT_STATES.PARTIALLY_REVERSED:
      return 'partially_reversed';
    case PAYMENT_STATES.INITIATED:
    case PAYMENT_STATES.PENDING:
    case PAYMENT_STATES.PROCESSING:
    case PAYMENT_STATES.UNKNOWN:
    default:
      return 'pending';
  }
};

const resolveLegacyInternalState = (payment) => {
  if (payment?.internalState) return payment.internalState;
  if (payment?.status === 'completed') return PAYMENT_STATES.COMPLETED;
  if (payment?.status === 'failed') return PAYMENT_STATES.FAILED;
  if (payment?.status === 'cancelled') return PAYMENT_STATES.CANCELLED;
  if (payment?.status === 'expired') return PAYMENT_STATES.EXPIRED;
  if (payment?.status === 'reversed') return PAYMENT_STATES.REVERSED;
  if (payment?.status === 'partially_reversed') return PAYMENT_STATES.PARTIALLY_REVERSED;
  return PAYMENT_STATES.PENDING;
};

const canTransition = (fromState, toState) => {
  if (!fromState || !toState) return false;
  if (fromState === toState) return false;
  const allowed = ALLOWED_TRANSITIONS[fromState] || [];
  return allowed.includes(toState);
};

/**
 * Atomically transitions a Payment document's internalState & legacy status.
 * Returns { updated: boolean, payment: Document|null, previousState: string|null }
 */
const transitionPaymentState = async ({
  paymentId,
  allowedFromStates,
  toState,
  reason = null,
  source = 'system',
  actor = null,
  responseCode = null,
  extraSet = {}
}) => {
  const existing = await Payment.findById(paymentId);
  if (!existing) {
    return { updated: false, payment: null, previousState: null, reason: 'not_found' };
  }

  const currentState = resolveLegacyInternalState(existing);

  if (currentState === toState) {
    return { updated: false, payment: existing, previousState: currentState, reason: 'already_in_state' };
  }

  if (!canTransition(currentState, toState)) {
    return { updated: false, payment: existing, previousState: currentState, reason: 'invalid_transition' };
  }

  if (Array.isArray(allowedFromStates) && !allowedFromStates.includes(currentState)) {
    return { updated: false, payment: existing, previousState: currentState, reason: 'state_mismatch' };
  }

  const stateQuery = existing.internalState
    ? { _id: paymentId, internalState: currentState }
    : { _id: paymentId, status: existing.status };

  const legacyStatus = mapInternalToLegacyStatus(toState);

  const historyEntry = {
    fromState: currentState,
    toState,
    reason,
    source,
    actor,
    responseCode,
    timestamp: new Date()
  };

  const setFields = {
    internalState: toState,
    status: legacyStatus,
    ...extraSet
  };

  if (toState === PAYMENT_STATES.COMPLETED && !existing.completedAt) {
    setFields.completedAt = new Date();
  }

  const updatedPayment = await Payment.findOneAndUpdate(
    stateQuery,
    {
      $set: setFields,
      $push: { statusHistory: historyEntry }
    },
    { new: true }
  );

  if (!updatedPayment) {
    // Concurrent modification occurred
    const latest = await Payment.findById(paymentId);
    return { updated: false, payment: latest, previousState: currentState, reason: 'concurrent_conflict' };
  }

  return { updated: true, payment: updatedPayment, previousState: currentState, reason: null };
};

module.exports = {
  PAYMENT_STATES,
  ALLOWED_TRANSITIONS,
  canTransition,
  mapInternalToLegacyStatus,
  resolveLegacyInternalState,
  transitionPaymentState
};

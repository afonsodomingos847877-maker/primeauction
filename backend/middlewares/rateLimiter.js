// Lightweight in-memory sliding-window rate limiter (zero external dependencies)
const buckets = new Map();

const createRateLimiter = ({ windowMs = 60 * 1000, max = 15, keyPrefix = 'rl', message = 'Demasiados pedidos. Por favor aguarde alguns instantes.' } = {}) => {
  return (req, res, next) => {
    const identity = req.user?.id || req.ip || req.headers['x-forwarded-for'] || 'anonymous';
    const key = `${keyPrefix}:${identity}`;
    const now = Date.now();
    const cutoff = now - windowMs;

    const timestamps = (buckets.get(key) || []).filter((ts) => ts > cutoff);
    if (timestamps.length >= max) {
      return res.status(429).json({
        success: false,
        error: message
      });
    }

    timestamps.push(now);
    buckets.set(key, timestamps);

    // Occasional cleanup to prevent unbounded map growth
    if (buckets.size > 5000) {
      for (const [k, list] of buckets.entries()) {
        if (!list.some((ts) => ts > cutoff)) {
          buckets.delete(k);
        }
      }
    }

    next();
  };
};

module.exports = {
  createRateLimiter
};

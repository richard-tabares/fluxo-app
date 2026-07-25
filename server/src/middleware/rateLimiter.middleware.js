export const rateLimiter = ({ windowMs = 60000, max = 10, message = 'Demasiadas solicitudes' } = {}) => {
  const store = new Map();

  return (req, res, next) => {
    const key = req.ip || req.headers['x-forwarded-for'];
    const now = Date.now();

    if (!store.has(key)) {
      store.set(key, []);
    }

    const timestamps = store.get(key).filter(t => now - t < windowMs);
    timestamps.push(now);
    store.set(key, timestamps);

    if (timestamps.length > max) {
      return res.status(429).json({ error: true, message });
    }

    next();
  };
};

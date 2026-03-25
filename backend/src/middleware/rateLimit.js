// Rate limiting simple en mémoire — 10 req/min par IP
const requests = new Map();

const MAX_REQUESTS = 10;
const WINDOW_MS = 60 * 1000; // 1 minute

// Nettoyage périodique
setInterval(() => {
  const now = Date.now();
  for (const [ip, data] of requests.entries()) {
    if (now > data.resetTime) {
      requests.delete(ip);
    }
  }
}, WINDOW_MS);

export function rateLimit(req, res, next) {
  const ip = req.ip || req.connection.remoteAddress || 'unknown';
  const now = Date.now();

  let data = requests.get(ip);

  if (!data || now > data.resetTime) {
    data = { count: 0, resetTime: now + WINDOW_MS };
    requests.set(ip, data);
  }

  data.count++;

  if (data.count > MAX_REQUESTS) {
    const retryAfter = Math.ceil((data.resetTime - now) / 1000);
    res.set('Retry-After', String(retryAfter));
    return res.status(429).json({
      error: `Muitas requisições. Tente novamente em ${retryAfter} segundos.`,
      code: 'RATE_LIMIT'
    });
  }

  next();
}

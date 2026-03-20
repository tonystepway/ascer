import rateLimit from 'express-rate-limit';

// Rate limiter для login endpoint (защита от brute force)
// 5 попыток за 15 минут
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 5, // Максимум 5 попыток
  message: {
    message: 'Слишком много попыток входа. Попробуйте через 15 минут',
  },
  standardHeaders: true, // Возвращать заголовки RateLimit-*
  legacyHeaders: false, // Отключить заголовки X-RateLimit-*
  keyGenerator: (req) => {
    // Нормализуем IP адрес (IPv4 и IPv6 считаются одинаково)
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    // Заменяем ::1 на 127.0.0.1 (localhost)
    const normalizedIp = ip === '::1' ? '127.0.0.1' : ip;
    console.log(`[RateLimiter] Request from IP: ${ip} -> ${normalizedIp}`);
    return normalizedIp;
  },
  handler: (req, res) => {
    console.log(`[RateLimiter] BLOCKED request from: ${req.ip}`);
    res.status(429).json({
      message: 'Слишком много попыток входа. Попробуйте через 15 минут',
    });
  },
});

// Общий rate limiter для API (защита от DDoS)
// 100 запросов за 15 минут
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 100, // Максимум 100 запросов
  message: {
    message: 'Слишком много запросов. Попробуйте позже',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Строгий rate limiter для админ-панели
// 30 запросов за 15 минут
export const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 30, // Максимум 30 запросов
  message: {
    message: 'Слишком много запросов к админ-панели',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

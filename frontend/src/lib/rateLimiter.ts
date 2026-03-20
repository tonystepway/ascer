/**
 * Rate Limiter для регистраций
 * Защита от массового создания аккаунтов
 * 
 * Не собирает персональные данные - использует анонимный fingerprint браузера
 */

const RATE_LIMIT_WINDOW = 5 * 60 * 1000; // 5 минут в миллисекундах
const MAX_REGISTRATIONS_PER_WINDOW = 1; // Максимум 1 регистрация в 5 минут
const STORAGE_KEY = 'rate_limit_registrations';

interface RateLimitData {
  fingerprint: string;
  timestamps: number[];
}

/**
 * Генерация анонимного fingerprint браузера
 * Не содержит персональных данных
 */
const generateFingerprint = (): string => {
  const components = [
    navigator.userAgent,
    navigator.language,
    screen.colorDepth,
    screen.width + 'x' + screen.height,
    new Date().getTimezoneOffset(),
    navigator.hardwareConcurrency || 'unknown',
    (navigator as any).deviceMemory || 'unknown',
  ];
  
  // Создаём хэш из компонентов
  const str = components.join('|');
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return 'fp_' + Math.abs(hash).toString(36);
};

/**
 * Проверка rate limit
 * @returns { allowed: boolean, remaining: number, resetAt: number }
 */
export const checkRegistrationRateLimit = (): {
  allowed: boolean;
  remaining: number;
  resetAt: number;
  message?: string;
} => {
  const fingerprint = generateFingerprint();
  const now = Date.now();
  
  // Получаем данные из localStorage
  const stored = localStorage.getItem(STORAGE_KEY);
  let data: RateLimitData | null = stored ? JSON.parse(stored) : null;
  
  // Если данных нет или fingerprint не совпадает, создаём новые
  if (!data || data.fingerprint !== fingerprint) {
    data = {
      fingerprint,
      timestamps: [],
    };
  }
  
  // Удаляем старые записи (старше 1 часа)
  const windowStart = now - RATE_LIMIT_WINDOW;
  data.timestamps = data.timestamps.filter(ts => ts > windowStart);
  
  // Проверяем лимит
  const remaining = MAX_REGISTRATIONS_PER_WINDOW - data.timestamps.length;
  const resetAt = data.timestamps.length > 0 
    ? data.timestamps[0] + RATE_LIMIT_WINDOW 
    : now + RATE_LIMIT_WINDOW;
  
  if (remaining <= 0) {
    // Лимит превышен
    const minutesUntilReset = Math.ceil((resetAt - now) / 60000);
    const secondsUntilReset = Math.ceil((resetAt - now) / 1000) % 60;
    
    return {
      allowed: false,
      remaining: 0,
      resetAt,
      message: `Слишком много регистраций. Попробуйте через ${minutesUntilReset} мин. ${secondsUntilReset} сек.`,
    };
  }
  
  // Разрешаем регистрацию
  data.timestamps.push(now);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  
  return {
    allowed: true,
    remaining: remaining - 1,
    resetAt,
  };
};

/**
 * Сброс rate limit (для тестирования)
 */
export const resetRateLimit = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};

/**
 * Получение текущей статистики rate limit
 */
export const getRateLimitInfo = (): {
  fingerprint: string;
  registrationsLastHour: number;
  remaining: number;
  resetAt: Date;
} => {
  const fingerprint = generateFingerprint();
  const stored = localStorage.getItem(STORAGE_KEY);
  const data: RateLimitData | null = stored ? JSON.parse(stored) : null;
  
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW;
  
  const timestamps = data?.fingerprint === fingerprint
    ? data.timestamps.filter(ts => ts > windowStart)
    : [];
  
  const resetAt = timestamps.length > 0
    ? new Date(timestamps[0] + RATE_LIMIT_WINDOW)
    : new Date(now + RATE_LIMIT_WINDOW);
  
  return {
    fingerprint,
    registrationsLastHour: timestamps.length,
    remaining: Math.max(0, MAX_REGISTRATIONS_PER_WINDOW - timestamps.length),
    resetAt,
  };
};

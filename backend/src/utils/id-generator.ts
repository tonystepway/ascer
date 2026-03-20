/**
 * Генерация Public ID формата GW-XXXX-YYYY-ZZZZ
 * Пример: GW-7A3F-9K2M-P4R8
 * 
 * Формат обеспечивает ~4.3 триллиона комбинаций,
 * что защищает от случайного подбора
 */
export const generatePublicId = (): string => {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const segment = () => {
    let result = '';
    for (let i = 0; i < 4; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };
  
  return `GW-${segment()}-${segment()}-${segment()}`;
};

/**
 * Генерация Secret Key (64 hex символа)
 * Используется для критических операций
 */
export const generateSecretKey = (): string => {
  const chars = '0123456789abcdef';
  let result = '';
  for (let i = 0; i < 64; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

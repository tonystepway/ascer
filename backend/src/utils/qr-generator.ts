import QRCode from 'qrcode';

/**
 * Генерация QR-кода для авторизации
 * @param publicId - Public ID пользователя
 * @param secretKey - Secret Key пользователя
 * @returns Base64 PNG изображение (data URL)
 */
export const generateAuthQR = async (
  publicId: string,
  secretKey: string
): Promise<string> => {
  // Формат: auth://giveaway?pid=PUBLIC_ID&sk=SECRET_KEY
  const authData = `auth://giveaway?pid=${publicId}&sk=${secretKey}`;
  
  const qrCode = await QRCode.toDataURL(authData, {
    width: 300,
    margin: 2,
    color: {
      dark: '#000000',
      light: '#FFFFFF'
    }
  });
  
  return qrCode;
};

/**
 * Парсинг данных из QR-кода
 * @param data - строка из QR-кода
 * @returns { publicId, secretKey } или null
 */
export const parseAuthQR = (data: string): { publicId: string; secretKey: string } | null => {
  try {
    const url = new URL(data);
    if (url.protocol !== 'auth:' || url.hostname !== 'giveaway') {
      return null;
    }
    const publicId = url.searchParams.get('pid');
    const secretKey = url.searchParams.get('sk');
    
    if (!publicId || !secretKey) {
      return null;
    }
    
    return { publicId, secretKey };
  } catch {
    return null;
  }
};

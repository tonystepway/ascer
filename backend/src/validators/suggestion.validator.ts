import { z } from 'zod';

/**
 * Разрешённые домены социальных сетей
 */
const ALLOWED_DOMAINS = [
  'vk.com',
  'www.vk.com',
  't.me',
  'telegram.me',
  'www.telegram.me',
  'youtube.com',
  'www.youtube.com',
  'youtu.be',
  'tiktok.com',
  'www.tiktok.com',
  'vm.tiktok.com',
  'twitch.tv',
  'www.twitch.tv',
  'clips.twitch.tv',
];

/**
 * Схема валидации предложения розыгрыша
 */
export const suggestionSchema = z.object({
  link: z.string()
    .url('Неверный формат ссылки')
    .refine(
      (url) => {
        try {
          const parsedUrl = new URL(url);
          const domain = parsedUrl.hostname.toLowerCase();
          return ALLOWED_DOMAINS.some(allowed => domain === allowed || domain.endsWith('.' + allowed));
        } catch {
          return false;
        }
      },
      {
        message: 'Ссылка должна вести на ВКонтакте, Telegram, YouTube, TikTok или Twitch',
      }
    ),
  comment: z.string()
    .max(500, 'Комментарий не должен превышать 500 символов')
    .optional()
    .nullable(),
});

/**
 * Валидация ссылки на социальную сеть
 * @param url - Ссылка для проверки
 * @returns true если ссылка валидна
 */
export const isValidSocialLink = (url: string): boolean => {
  try {
    const parsedUrl = new URL(url);
    const domain = parsedUrl.hostname.toLowerCase();
    return ALLOWED_DOMAINS.some(allowed => domain === allowed || domain.endsWith('.' + allowed));
  } catch {
    return false;
  }
};

/**
 * Определение социальной сети по ссылке
 * @param url - Ссылка
 * @returns Название социальной сети или null
 */
export const getSocialNetworkFromLink = (url: string): string | null => {
  try {
    const parsedUrl = new URL(url);
    const domain = parsedUrl.hostname.toLowerCase();
    
    if (domain.includes('vk.com')) return 'ВКонтакте';
    if (domain.includes('t.me') || domain.includes('telegram.me')) return 'Telegram';
    if (domain.includes('youtube.com') || domain.includes('youtu.be')) return 'YouTube';
    if (domain.includes('tiktok.com')) return 'TikTok';
    if (domain.includes('twitch.tv')) return 'Twitch';
    
    return null;
  } catch {
    return null;
  }
};

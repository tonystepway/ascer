import dotenv from 'dotenv';

dotenv.config();

/**
 * Отправка сообщения в Telegram боту
 * @param message - Текст сообщения
 * @returns Promise<boolean> - Успешность отправки
 */
export const sendTelegramMessage = async (message: string): Promise<boolean> => {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  // Если токен или chat_id не настроены, логируем и возвращаем false
  if (!botToken || !chatId) {
    console.warn('⚠️ Telegram не настроен: отсутствуют TELEGRAM_BOT_TOKEN или TELEGRAM_CHAT_ID');
    console.log('📝 Сообщение для отправки:', message);
    return false;
  }

  try {
    const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'HTML',
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('❌ Telegram API error:', errorData);
      return false;
    }

    console.log('✅ Сообщение отправлено в Telegram');
    return true;
  } catch (error) {
    console.error('❌ Ошибка отправки в Telegram:', error);
    return false;
  }
};

/**
 * Форматирование сообщения о новом предложении розыгрыша
 */
export const formatSuggestionMessage = (data: {
  userPublicId?: string | null;
  link: string;
  comment?: string | null;
  createdAt: string;
}): string => {
  const { userPublicId, link, comment, createdAt } = data;
  
  let message = `🎁 <b>Новое предложение розыгрыша!</b>\n\n`;
  
  if (userPublicId) {
    message += `👤 <b>Пользователь:</b> <code>${userPublicId}</code>\n`;
  } else {
    message += `👤 <b>Пользователь:</b> Аноним\n`;
  }
  
  message += `🔗 <b>Ссылка:</b> <a href="${link}">${link}</a>\n`;
  
  if (comment) {
    message += `💬 <b>Комментарий:</b> ${escapeHtml(comment)}\n`;
  }
  
  message += `🕒 <b>Дата:</b> ${new Date(createdAt).toLocaleString('ru-RU')}`;
  
  return message;
};

/**
 * Экранирование HTML символов для безопасности
 */
const escapeHtml = (text: string): string => {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

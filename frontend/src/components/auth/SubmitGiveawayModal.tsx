import React, { useState } from 'react';
import { X, Send, Link as LinkIcon } from 'lucide-react';
import { suggestionsApi } from '../../lib/api';

interface SubmitGiveawayModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const SubmitGiveawayModal: React.FC<SubmitGiveawayModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [link, setLink] = useState('');
  const [comment, setComment] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Валидация ссылки
  const validateLink = (url: string): boolean => {
    try {
      const parsedUrl = new URL(url);
      const domain = parsedUrl.hostname.toLowerCase();
      
      const allowedDomains = [
        'vk.com',
        't.me',
        'telegram.me',
        'youtube.com',
        'youtu.be',
        'tiktok.com',
        'twitch.tv',
      ];
      
      return allowedDomains.some(allowed => 
        domain === allowed || domain.endsWith('.' + allowed) || domain.includes(allowed)
      );
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Валидация
    if (!link.trim()) {
      setError('Введите ссылку');
      return;
    }

    if (!validateLink(link)) {
      setError('Ссылка должна вести на ВКонтакте, Telegram, YouTube, TikTok или Twitch');
      return;
    }

    if (comment.length > 500) {
      setError('Комментарий не должен превышать 500 символов');
      return;
    }

    setIsLoading(true);

    try {
      await suggestionsApi.create({
        link: link.trim(),
        comment: comment.trim() || null,
      });

      setSuccess(true);
      
      // Закрыть модальное окно через 2 секунды
      setTimeout(() => {
        onSuccess();
        setLink('');
        setComment('');
        setSuccess(false);
        onClose();
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Ошибка отправки. Попробуйте позже.');
    } finally {
      setIsLoading(false);
    }
  };

  const getSocialNetworkIcon = () => {
    try {
      const domain = new URL(link).hostname.toLowerCase();
      if (domain.includes('vk.com')) return 'ВКонтакте';
      if (domain.includes('t.me') || domain.includes('telegram.me')) return 'Telegram';
      if (domain.includes('youtube.com') || domain.includes('youtu.be')) return 'YouTube';
      if (domain.includes('tiktok.com')) return 'TikTok';
      if (domain.includes('twitch.tv')) return 'Twitch';
    } catch {
      // URL ещё не валиден
    }
    return null;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-[#1C1C1E] rounded-2xl border border-white/10 p-6">
        {/* Кнопка закрытия */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors"
        >
          <X size={24} />
        </button>

        {/* Заголовок */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#0A84FF]/20 flex items-center justify-center">
            <Send size={32} className="text-[#0A84FF]" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">
            Отправить розыгрыш
          </h2>
          <p className="text-white/60 text-sm">
            Предложите розыгрыш для добавления в приложение
          </p>
        </div>

        {success ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-500/20 flex items-center justify-center">
              <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-white font-semibold mb-1">Отправлено!</p>
            <p className="text-white/60 text-sm">
              Розыгрыш будет проверен и добавлен
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Поле ссылки */}
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Ссылка на розыгрыш *
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40">
                  <LinkIcon size={20} />
                </div>
                <input
                  type="url"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder="https://vk.com/giveaway..."
                  className="w-full pl-12 pr-4 py-3 bg-[#2C2C2E] border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-[#0A84FF] focus:ring-1 focus:ring-[#0A84FF] transition-colors"
                  disabled={isLoading}
                />
              </div>
              {getSocialNetworkIcon() && (
                <p className="mt-2 text-sm text-green-500">
                  ✓ Социальная сеть: {getSocialNetworkIcon()}
                </p>
              )}
            </div>

            {/* Поле комментария */}
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Комментарий (необязательно)
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Расскажите подробнее о розыгрыше..."
                rows={3}
                maxLength={500}
                className="w-full px-4 py-3 bg-[#2C2C2E] border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-[#0A84FF] focus:ring-1 focus:ring-[#0A84FF] transition-colors resize-none"
                disabled={isLoading}
              />
              <div className="flex justify-between items-center mt-1">
                <p className="text-xs text-white/40">
                  Поможет администратору проверить розыгрыш
                </p>
                <p className="text-xs text-white/40">
                  {comment.length}/500
                </p>
              </div>
            </div>

            {/* Сообщение об ошибке */}
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                <p className="text-sm text-red-500">{error}</p>
              </div>
            )}

            {/* Кнопка отправки */}
            <button
              type="submit"
              disabled={isLoading || !link.trim()}
              className="w-full py-4 bg-[#0A84FF] hover:bg-[#0070E0] disabled:bg-white/10 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Отправка...
                </>
              ) : (
                <>
                  <Send size={20} />
                  Отправить
                </>
              )}
            </button>

            {/* Подсказка */}
            <div className="p-4 bg-[#2C2C2E]/50 rounded-xl border border-white/5">
              <p className="text-xs text-white/60">
                💡 После проверки администратор добавит розыгрыш в приложение.
                Вы получите уведомление, если розыгрыш будет одобрен.
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

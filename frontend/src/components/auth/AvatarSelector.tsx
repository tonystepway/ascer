import React from 'react';
import { X, Check } from 'lucide-react';

interface Avatar {
  id: number;
  src: string;
  name: string;
}

interface AvatarSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (avatarId: number) => void;
  selectedAvatar?: number | null;
}

const avatars: Avatar[] = [
  { id: 1, src: '/avatars/avatar-01.svg', name: 'Кот в кепке' },
  { id: 2, src: '/avatars/avatar-02.svg', name: 'Собака в бини' },
  { id: 3, src: '/avatars/avatar-03.svg', name: 'Медведь в кепке' },
  { id: 4, src: '/avatars/avatar-04.svg', name: 'Лиса в ушанке' },
  { id: 5, src: '/avatars/avatar-05.svg', name: 'Панда в кепке' },
  { id: 6, src: '/avatars/avatar-06.svg', name: 'Лев в кепке' },
  { id: 7, src: '/avatars/avatar-07.svg', name: 'Заяц в шапке' },
  { id: 8, src: '/avatars/avatar-08.svg', name: 'Пингвин в шапке' },
  { id: 9, src: '/avatars/avatar-09.svg', name: 'Свинка в кепке' },
  { id: 10, src: '/avatars/avatar-10.svg', name: 'Лягушка в кепке' },
  { id: 11, src: '/avatars/avatar-11.svg', name: 'Сова в кепке' },
  { id: 12, src: '/avatars/avatar-12.svg', name: 'Коала в шапке' },
  { id: 13, src: '/avatars/avatar-13.svg', name: 'Тигр в кепке' },
  { id: 14, src: '/avatars/avatar-14.svg', name: 'Обезьяна в шапке' },
  { id: 15, src: '/avatars/avatar-15.svg', name: 'Белка в кепке' },
  { id: 16, src: '/avatars/avatar-16.svg', name: 'Ёж в шапке' },
  { id: 17, src: '/avatars/avatar-17.svg', name: 'Волк в шапке' },
  { id: 18, src: '/avatars/avatar-18.svg', name: 'Крокодил в кепке' },
  { id: 19, src: '/avatars/avatar-19.svg', name: 'Жираф в кепке' },
  { id: 20, src: '/avatars/avatar-20.svg', name: 'Дельфин в шапке' },
];

export const AvatarSelector: React.FC<AvatarSelectorProps> = ({
  isOpen,
  onClose,
  onSelect,
  selectedAvatar,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl bg-[#1C1C1E] rounded-2xl border border-white/10 p-6 max-h-[80vh] overflow-hidden flex flex-col">
        {/* Заголовок */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Выберите аватарку</h2>
          <button
            onClick={onClose}
            className="text-white/50 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Сетка аватарок */}
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-4 overflow-y-auto flex-1 pb-4">
          {avatars.map((avatar) => (
            <button
              key={avatar.id}
              onClick={() => onSelect(avatar.id)}
              className={`relative aspect-square rounded-xl overflow-hidden transition-all duration-200 hover:scale-105 ${
                selectedAvatar === avatar.id
                  ? 'ring-4 ring-[#0A84FF] shadow-lg shadow-blue-500/50'
                  : 'hover:ring-2 hover:ring-white/50'
              }`}
              title={avatar.name}
            >
              <img
                src={avatar.src}
                alt={avatar.name}
                className="w-full h-full object-cover"
              />
              {selectedAvatar === avatar.id && (
                <div className="absolute inset-0 bg-[#0A84FF]/30 flex items-center justify-center">
                  <Check size={32} className="text-white drop-shadow-lg" />
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Подсказка */}
        <p className="text-white/40 text-xs text-center mt-4">
          Нажмите на аватарку, чтобы выбрать
        </p>
      </div>
    </div>
  );
};

import React from 'react';
import { X } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegister: () => void;
  onLoginClick: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onRegister,
  onLoginClick,
}) => {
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
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-white mb-2">
            🔐 Анонимный вход
          </h2>
          <p className="text-white/60">
            Без email и пароля
          </p>
        </div>
        
        {/* Кнопки действий */}
        <div className="space-y-4">
          <button
            onClick={onRegister}
            className="w-full py-4 bg-[#0A84FF] hover:bg-[#0070E0] text-white font-semibold rounded-xl transition-colors"
          >
            Создать аккаунт
          </button>
          
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-[#1C1C1E] text-white/50">или</span>
            </div>
          </div>
          
          <button
            onClick={onLoginClick}
            className="w-full py-4 bg-[#2C2C2E] hover:bg-[#3A3A3C] text-white font-semibold rounded-xl border border-white/10 transition-colors"
          >
            Войти по ID
          </button>
        </div>
        
        {/* Подсказка */}
        <div className="mt-6 p-4 bg-[#2C2C2E]/50 rounded-xl border border-white/5">
          <p className="text-sm text-white/60">
            💡 Ваш ID — это единственный ключ от аккаунта. 
            Сохраните его в надёжном месте!
          </p>
        </div>
      </div>
    </div>
  );
};

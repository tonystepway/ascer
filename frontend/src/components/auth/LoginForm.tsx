import React, { useState } from 'react';
import { ArrowLeft, QrCode } from 'lucide-react';

interface LoginFormProps {
  onBack: () => void;
  onLogin: (publicId: string) => void;
  onScanQR: () => void;
  isLoading?: boolean;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  onBack,
  onLogin,
  onScanQR,
  isLoading = false,
}) => {
  const [publicId, setPublicId] = useState('');
  const [error, setError] = useState('');
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Валидация формата
    const idRegex = /^GW-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
    if (!idRegex.test(publicId.toUpperCase())) {
      setError('Неверный формат ID');
      return;
    }

    onLogin(publicId.toUpperCase());
  };
  
  return (
    <div className="min-h-screen bg-[#000000] p-6 flex flex-col">
      {/* Кнопка назад */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-white/60 hover:text-white mb-8"
      >
        <ArrowLeft size={20} />
        Назад
      </button>
      
      {/* Заголовок */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-2">
          🔑 Вход по ID
        </h1>
        <p className="text-white/60">
          Введите ваш Public ID
        </p>
      </div>
      
      {/* Форма */}
      <form onSubmit={handleSubmit} className="flex-1">
        <div className="mb-4">
          <input
            type="text"
            value={publicId}
            onChange={(e) => setPublicId(e.target.value.toUpperCase())}
            placeholder="GW-XXXX-YYYY-ZZZZ"
            className="w-full bg-[#1C1C1E] text-white text-center font-mono text-lg px-4 py-4 rounded-xl border border-white/10 focus:border-[#0A84FF] focus:outline-none"
            maxLength={17}
          />
        </div>
        
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 mb-4">
            <p className="text-[#FF453A] text-sm font-medium">{error}</p>
            <p className="text-white/60 text-xs mt-2">
              Пример: <code className="bg-white/10 px-2 py-1 rounded">GW-0000-0000-0001</code>
            </p>
            <button
              onClick={() => {
                setPublicId('GW-0000-0000-0001');
                setError('');
              }}
              className="text-[#0A84FF] text-xs mt-1 hover:underline"
            >
              Использовать этот ID
            </button>
          </div>
        )}
        
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-4 bg-[#0A84FF] hover:bg-[#0070E0] disabled:bg-[#0A84FF]/50 text-white font-semibold rounded-xl transition-colors mb-4"
        >
          {isLoading ? 'Вход...' : 'Войти'}
        </button>
      </form>
      
      {/* Кнопка сканирования QR */}
      <div className="mt-4">
        <p className="text-white/60 text-sm text-center mb-4">или</p>
        <button
          onClick={onScanQR}
          className="w-full py-4 bg-[#2C2C2E] hover:bg-[#3A3A3C] text-white font-semibold rounded-xl border border-white/10 transition-colors flex items-center justify-center gap-2"
        >
          <QrCode size={20} />
          Сканировать QR-код
        </button>
      </div>
    </div>
  );
};

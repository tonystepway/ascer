import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface RegisterSuccessProps {
  publicId: string;
  secretKey: string;
  qrCode: string;
  onContinue: () => void;
}

export const RegisterSuccess: React.FC<RegisterSuccessProps> = ({
  publicId,
  secretKey,
  qrCode,
  onContinue,
}) => {
  const [copiedId, setCopiedId] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);
  
  const copyToClipboard = async (text: string, setter: (v: boolean) => void) => {
    await navigator.clipboard.writeText(text);
    setter(true);
    setTimeout(() => setter(false), 2000);
  };
  
  const copyAll = async () => {
    const allData = `Giveaway Aggregator\nID: ${publicId}\nSecret Key: ${secretKey}`;
    await navigator.clipboard.writeText(allData);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };
  
  return (
    <div className="min-h-screen bg-[#000000] p-6 flex flex-col items-center justify-center">
      <div className="w-full max-w-md">
        {/* Заголовок */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">✅</div>
          <h1 className="text-2xl font-bold text-white mb-2">
            Аккаунт создан!
          </h1>
        </div>
        
        {/* Предупреждение */}
        <div className="p-4 bg-[#FF9500]/10 border border-[#FF9500]/30 rounded-xl mb-6">
          <p className="text-[#FF9500] font-semibold text-center">
            ⚠️ ВНИМАНИЕ: Сохраните эти данные
          </p>
          <p className="text-white/60 text-sm text-center mt-1">
            Без них вы потеряете доступ навсегда
          </p>
        </div>
        
        {/* QR-код и ID */}
        <div className="bg-[#1C1C1E] rounded-2xl p-6 border border-white/10 mb-6">
          {/* QR-код */}
          <div className="flex justify-center mb-6">
            <div className="bg-white p-4 rounded-xl">
              <img src={qrCode} alt="Auth QR Code" className="w-48 h-48" />
            </div>
          </div>
          
          {/* Public ID */}
          <div className="mb-4">
            <label className="text-white/60 text-sm mb-2 block">
              Ваш ID для входа:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={publicId}
                readOnly
                className="flex-1 bg-[#2C2C2E] text-white font-mono px-4 py-3 rounded-xl border border-white/10"
              />
              <button
                onClick={() => copyToClipboard(publicId, setCopiedId)}
                className="px-4 bg-[#0A84FF] hover:bg-[#0070E0] rounded-xl transition-colors"
              >
                {copiedId ? <Check size={20} /> : <Copy size={20} />}
              </button>
            </div>
          </div>
          
          {/* Secret Key */}
          <div>
            <label className="text-white/60 text-sm mb-2 block">
              Секретный ключ:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={secretKey}
                readOnly
                className="flex-1 bg-[#2C2C2E] text-white font-mono text-xs px-4 py-3 rounded-xl border border-white/10"
              />
              <button
                onClick={() => copyToClipboard(secretKey, setCopiedKey)}
                className="px-4 bg-[#0A84FF] hover:bg-[#0070E0] rounded-xl transition-colors"
              >
                {copiedKey ? <Check size={20} /> : <Copy size={20} />}
              </button>
            </div>
          </div>
        </div>
        
        {/* Кнопка "Скопировать всё" */}
        <button
          onClick={copyAll}
          className="w-full py-4 bg-[#2C2C2E] hover:bg-[#3A3A3C] text-white font-semibold rounded-xl border border-white/10 transition-colors mb-4"
        >
          {copiedAll ? '✓ Скопировано' : '📋 Скопировать всё'}
        </button>
        
        {/* Кнопка продолжения */}
        <button
          onClick={onContinue}
          className="w-full py-4 bg-[#0A84FF] hover:bg-[#0070E0] text-white font-semibold rounded-xl transition-colors"
        >
          Готово
        </button>
        
        {/* Совет */}
        <div className="mt-6 text-center">
          <p className="text-white/60 text-sm">
            💡 Совет: Сделайте скриншот или сохраните в менеджере паролей
          </p>
        </div>
      </div>
    </div>
  );
};

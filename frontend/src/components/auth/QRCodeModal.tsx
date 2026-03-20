import React from 'react';
import { X, Copy, Check } from 'lucide-react';
import QRCode from 'qrcode';

interface QRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  publicId: string;
  secretKey: string;
}

export const QRCodeModal: React.FC<QRCodeModalProps> = ({
  isOpen,
  onClose,
  publicId,
  secretKey,
}) => {
  const [qrCode, setQrCode] = React.useState<string>('');
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) {
      // Генерация QR-кода из publicId и secretKey
      // Для продакшена используем HTTPS ссылку
      const domain = import.meta.env.VITE_APP_DOMAIN || window.location.origin || 'http://localhost:3000';
      const authData = `${domain}/auth/qr?pid=${publicId}&sk=${secretKey}`;
      QRCode.toDataURL(authData, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      }).then(setQrCode);
    }
  }, [isOpen, publicId, secretKey]);

  const copyToClipboard = async () => {
    const allData = `Giveaway Aggregator\nID: ${publicId}\nSecret Key: ${secretKey}`;
    await navigator.clipboard.writeText(allData);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
          <h2 className="text-xl font-bold text-white mb-2">
            QR-код для входа
          </h2>
          <p className="text-white/60 text-sm">
            Отсканируйте для входа на другом устройстве
          </p>
        </div>

        {/* QR-код */}
        <div className="flex justify-center mb-6">
          <div className="bg-white p-4 rounded-xl">
            {qrCode && (
              <img src={qrCode} alt="Auth QR Code" className="w-56 h-56" />
            )}
          </div>
        </div>

        {/* Public ID */}
        <div className="mb-4">
          <label className="text-white/60 text-sm mb-2 block">
            Ваш ID:
          </label>
          <div className="bg-[#2C2C2E] text-white font-mono text-sm px-4 py-3 rounded-xl border border-white/10 break-all">
            {publicId}
          </div>
        </div>

        {/* Кнопка копирования */}
        <button
          onClick={copyToClipboard}
          className="w-full py-4 bg-[#2C2C2E] hover:bg-[#3A3A3C] text-white font-semibold rounded-xl border border-white/10 transition-colors flex items-center justify-center gap-2 mb-4"
        >
          {copied ? <Check size={20} /> : <Copy size={20} />}
          {copied ? 'Скопировано' : 'Скопировать данные'}
        </button>

        {/* Предупреждение */}
        <div className="p-4 bg-[#FF9500]/10 border border-[#FF9500]/30 rounded-xl">
          <p className="text-[#FF9500] text-sm text-center">
            ⚠️ Не показывайте QR-код и Secret Key никому
          </p>
        </div>
      </div>
    </div>
  );
};

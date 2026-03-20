import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

interface QRScannerProps {
  onScan: (publicId: string) => void;
  onClose: () => void;
}

export const QRScanner: React.FC<QRScannerProps> = ({ onScan, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState('');
  const [hasPermission, setHasPermission] = useState(false);
  
  useEffect(() => {
    // Запрос доступа к камере
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setHasPermission(true);
        }
      } catch (err) {
        setError('Нет доступа к камере');
        setHasPermission(false);
      }
    };
    
    startCamera();
    
    return () => {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);
  
  // Имитация сканирования (для демонстрации)
  const handleManualScan = () => {
    // В реальной реализации использовать html5-qrcode
    const mockPublicId = 'GW-7A3F-9K2M-P4R8';
    onScan(mockPublicId);
  };
  
  return (
    <div className="fixed inset-0 z-50 bg-[#000000] flex flex-col">
      {/* Заголовок */}
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <h2 className="text-white font-semibold">Сканирование QR-кода</h2>
        <button onClick={onClose} className="text-white/60 hover:text-white">
          <X size={24} />
        </button>
      </div>
      
      {/* Видео с камеры */}
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        {hasPermission ? (
          <div className="relative w-full max-w-sm">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full rounded-2xl"
            />
            <div className="absolute inset-0 border-2 border-[#0A84FF] rounded-2xl animate-pulse" />
          </div>
        ) : (
          <div className="text-center">
            <div className="text-5xl mb-4">📷</div>
            <p className="text-white/60 mb-4">
              {error || 'Запрос доступа к камере...'}
            </p>
          </div>
        )}
        
        {/* Инструкция */}
        <p className="text-white/60 text-center mt-6">
          Наведите камеру на QR-код из экрана регистрации
        </p>
      </div>
      
      {/* Кнопка ручного ввода (для тестирования) */}
      <div className="p-4 border-t border-white/10">
        <button
          onClick={handleManualScan}
          className="w-full py-4 bg-[#2C2C2E] hover:bg-[#3A3A3C] text-white font-semibold rounded-xl border border-white/10 transition-colors"
        >
          Использовать тестовый ID
        </button>
      </div>
    </div>
  );
};

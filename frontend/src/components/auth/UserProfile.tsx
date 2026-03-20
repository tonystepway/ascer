import React, { useState } from 'react';
import { Copy, Check, LogOut, Trash2, QrCode, ArrowLeft, Image, PlusCircle } from 'lucide-react';
import { useUserAuth } from '../../hooks/useUserAuth';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '../../store/user.store';
import { QRCodeModal } from './QRCodeModal';
import { AvatarSelector } from './AvatarSelector';
import { SubmitGiveawayModal } from './SubmitGiveawayModal';

export const UserProfile: React.FC = () => {
  const navigate = useNavigate();
  const { user, signOut, updateSettings, removeAccount } = useUserAuth();
  const { secretKey, updateUser } = useUserStore();
  const [copied, setCopied] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deviceLimitEnabled, setDeviceLimitEnabled] = useState(false);
  const [deviceLimit, setDeviceLimit] = useState(3);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showAvatarSelector, setShowAvatarSelector] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const handleGoBack = () => {
    navigate('/');
  };

  const handleSignOut = () => {
    signOut();
    navigate('/');
  };

  const handleSelectAvatar = (avatarId: number) => {
    updateUser({ avatarId });
    setShowAvatarSelector(false);
  };

  if (!user) return null;
  
  const copyPublicId = async () => {
    await navigator.clipboard.writeText(user.publicId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  const handleToggleDeviceLimit = () => {
    setDeviceLimitEnabled(!deviceLimitEnabled);
    if (!deviceLimitEnabled) {
      updateSettings({ deviceLimit });
    } else {
      updateSettings({ deviceLimit: 0 });
    }
  };
  
  const handleDeleteAccount = async () => {
    await removeAccount();
    navigate('/');
  };
  
  return (
    <div className="min-h-screen bg-[#000000] p-6">
      <div className="max-w-md mx-auto">
        {/* Кнопка назад */}
        <button
          onClick={handleGoBack}
          className="flex items-center gap-2 text-white/60 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft size={20} />
          Назад
        </button>

        {/* Заголовок */}
        <h1 className="text-2xl font-bold text-white mb-8">
          👤 Профиль
        </h1>
        
        {/* Карточка профиля */}
        <div className="bg-[#1C1C1E] rounded-2xl p-6 border border-white/10 mb-6">
          <div className="flex items-center gap-4 mb-6">
            {/* Аватарка */}
            <button
              onClick={() => setShowAvatarSelector(true)}
              className="relative w-20 h-20 rounded-full overflow-hidden bg-[#0A84FF] hover:ring-4 hover:ring-[#0A84FF]/50 transition-all"
              title="Изменить аватарку"
            >
              {user.avatarId ? (
                <img
                  src={`/avatars/avatar-${String(user.avatarId).padStart(2, '0')}.svg`}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-white">
                  {user.publicId.charAt(0)}
                </div>
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                <Image size={24} className="text-white" />
              </div>
            </button>

            <div className="flex-1">
              <h2 className="text-lg font-semibold text-white mb-1">Ваш профиль</h2>
              <p className="text-white/60 text-sm">Нажмите на аватарку, чтобы изменить</p>
            </div>
          </div>

          {/* Кнопка "Отправить розыгрыш" */}
          <button
            onClick={() => setShowSubmitModal(true)}
            className="w-full py-4 bg-gradient-to-r from-[#0A84FF] to-[#BF5AF2] hover:from-[#0070E0] hover:to-[#A045D0] text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#0A84FF]/20"
          >
            <PlusCircle size={20} />
            Отправить розыгрыш
          </button>

          {/* Public ID */}
          <div className="mt-4">
            <label className="text-white/60 text-sm mb-2 block">
              Ваш ID:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={user.publicId}
                readOnly
                className="flex-1 bg-[#2C2C2E] text-white font-mono px-4 py-3 rounded-xl border border-white/10"
              />
              <button
                onClick={copyPublicId}
                className="px-4 bg-[#0A84FF] hover:bg-[#0070E0] rounded-xl transition-colors"
              >
                {copied ? <Check size={20} /> : <Copy size={20} />}
              </button>
            </div>
          </div>

          {/* Кнопка показа QR-кода */}
          <div className="mt-4">
            <button
              onClick={() => setShowQRModal(true)}
              disabled={!secretKey}
              className="w-full py-3 bg-[#2C2C2E] hover:bg-[#3A3A3C] disabled:bg-[#2C2C2E]/50 disabled:cursor-not-allowed text-white font-semibold rounded-xl border border-white/10 transition-colors flex items-center justify-center gap-2"
            >
              <QrCode size={20} />
              {secretKey ? 'Показать QR-код для входа' : 'QR-код недоступен'}
            </button>
            {!secretKey && (
              <p className="text-white/40 text-xs text-center mt-2">
                QR-код доступен только после новой регистрации
              </p>
            )}
          </div>
        </div>

        {/* Настройки безопасности */}
        <div className="bg-[#1C1C1E] rounded-2xl p-6 border border-white/10 mb-6">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            🔒 Безопасность
          </h2>
          
          <div className="flex items-center justify-between py-3 border-b border-white/10">
            <div>
              <p className="text-white">Ограничение устройств</p>
              <p className="text-white/60 text-sm">
                Максимум одновременных сессий
              </p>
            </div>
            <button
              onClick={handleToggleDeviceLimit}
              className={`w-12 h-6 rounded-full transition-colors ${
                deviceLimitEnabled ? 'bg-[#0A84FF]' : 'bg-[#3A3A3C]'
              }`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full transition-transform ${
                  deviceLimitEnabled ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
          
          {deviceLimitEnabled && (
            <div className="mt-4">
              <label className="text-white/60 text-sm mb-2 block">
                Максимум устройств:
              </label>
              <select
                value={deviceLimit}
                onChange={(e) => setDeviceLimit(Number(e.target.value))}
                className="w-full bg-[#2C2C2E] text-white px-4 py-3 rounded-xl border border-white/10"
              >
                <option value="1">1 устройство</option>
                <option value="2">2 устройства</option>
                <option value="3">3 устройства</option>
                <option value="5">5 устройств</option>
                <option value="10">10 устройств</option>
              </select>
            </div>
          )}
        </div>
        
        {/* Опасная зона */}
        <div className="bg-[#1C1C1E] rounded-2xl p-6 border border-[#FF453A]/30">
          <h2 className="text-lg font-semibold text-[#FF453A] mb-4 flex items-center gap-2">
            ⚠️ Опасная зона
          </h2>
          
          {!showDeleteConfirm ? (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="w-full py-4 bg-[#FF453A]/10 hover:bg-[#FF453A]/20 text-[#FF453A] font-semibold rounded-xl border border-[#FF453A]/30 transition-colors flex items-center justify-center gap-2"
            >
              <Trash2 size={20} />
              Удалить аккаунт
            </button>
          ) : (
            <div>
              <p className="text-white/60 text-sm mb-4">
                Вы уверены? После удаления доступ будет потерян навсегда.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 py-4 bg-[#2C2C2E] hover:bg-[#3A3A3C] text-white font-semibold rounded-xl transition-colors"
                >
                  Отмена
                </button>
                <button
                  onClick={handleDeleteAccount}
                  className="flex-1 py-4 bg-[#FF453A] hover:bg-[#FF453A]/80 text-white font-semibold rounded-xl transition-colors"
                >
                  Удалить
                </button>
              </div>
            </div>
          )}
        </div>
        
        {/* Кнопка выхода */}
        <button
          onClick={handleSignOut}
          className="w-full mt-6 py-4 bg-[#2C2C2E] hover:bg-[#3A3A3C] text-white font-semibold rounded-xl border border-white/10 transition-colors flex items-center justify-center gap-2"
        >
          <LogOut size={20} />
          Выйти
        </button>
      </div>

      {/* Модальное окно QR-кода */}
      {secretKey && (
        <QRCodeModal
          isOpen={showQRModal}
          onClose={() => setShowQRModal(false)}
          publicId={user.publicId}
          secretKey={secretKey}
        />
      )}

      {/* Модальное окно выбора аватарки */}
      <AvatarSelector
        isOpen={showAvatarSelector}
        onClose={() => setShowAvatarSelector(false)}
        onSelect={handleSelectAvatar}
        selectedAvatar={user.avatarId}
      />

      {/* Модальное окно отправки розыгрыша */}
      <SubmitGiveawayModal
        isOpen={showSubmitModal}
        onClose={() => setShowSubmitModal(false)}
        onSuccess={() => {}}
      />
    </div>
  );
};

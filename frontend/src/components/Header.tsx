import React from 'react';
import { LogIn } from 'lucide-react';
import { Button } from './Button';
import { useNavigate } from 'react-router-dom';
import { useUserAuth } from '../hooks/useUserAuth';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useUserAuth();

  const handleProfileClick = () => {
    if (isAuthenticated) {
      navigate('/profile');
    } else {
      navigate('/auth');
    }
  };

  return (
    <header className="sticky top-0 z-40 glass-light border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logo.jpg" alt="Logo" className="w-10 h-10 rounded-ios-lg object-cover" />
            <div>
              <h1 className="text-xl font-bold text-white">WinGater</h1>
              <p className="text-xs text-ios-muted">Агрегатор розыгрышей</p>
            </div>
          </div>

          {isAuthenticated && user ? (
            // Аватарка для авторизованных пользователей
            <button
              onClick={handleProfileClick}
              className="w-10 h-10 rounded-full overflow-hidden bg-ios-blue hover:ring-4 hover:ring-[#0A84FF]/50 transition-all shadow-lg"
              title="Профиль"
            >
              {user.avatarId ? (
                <img
                  src={`/avatars/avatar-${String(user.avatarId).padStart(2, '0')}.svg`}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white font-bold text-sm">
                  {user.publicId.charAt(0).toUpperCase()}
                </div>
              )}
            </button>
          ) : (
            // Кнопка "Войти" для неавторизованных
            <Button
              variant="glass"
              size="sm"
              icon={LogIn}
              onClick={handleProfileClick}
            >
              Войти
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};

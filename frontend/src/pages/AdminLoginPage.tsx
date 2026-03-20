import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User } from 'lucide-react';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { useAuthStore } from '../store/authStore';
import { LoadingPage } from '../components/LoadingSpinner';
import { ToastContainer } from '../components/Toast';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, isLoading, error, clearError } = useAuthStore();
  const [credentials, setCredentials] = useState({
    login: '',
    password: '',
  });
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Защита от индексации
  React.useEffect(() => {
    const metaRobots = document.createElement('meta');
    metaRobots.name = 'robots';
    metaRobots.content = 'noindex, nofollow';
    document.head.appendChild(metaRobots);

    const metaGooglebot = document.createElement('meta');
    metaGooglebot.name = 'googlebot';
    metaGooglebot.content = 'noindex, nofollow';
    document.head.appendChild(metaGooglebot);

    const metaYandex = document.createElement('meta');
    metaYandex.name = 'yandex';
    metaYandex.content = 'noindex, nofollow';
    document.head.appendChild(metaYandex);

    return () => {
      document.head.removeChild(metaRobots);
      document.head.removeChild(metaGooglebot);
      document.head.removeChild(metaYandex);
    };
  }, []);

  const addToast = (message: string, type: 'success' | 'error' | 'info') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  React.useEffect(() => {
    if (error) {
      addToast(error, 'error');
      clearError();
    }
  }, [error]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await login(credentials);
      addToast('Успешный вход!', 'success');
      setTimeout(() => navigate('/admin'), 500);
    } catch {
      // Ошибка уже обработана в store
    }
  };

  if (isLoading) {
    return <LoadingPage message="Вход..." />;
  }

  return (
    <div className="min-h-screen bg-ios-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="glass rounded-ios-lg p-8">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-ios-lg bg-ios-blue flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Админ-панель</h1>
            <p className="text-ios-muted">Войдите для управления розыгрышами</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Логин"
              type="text"
              placeholder="Введите логин"
              icon={User}
              value={credentials.login}
              onChange={(e) => setCredentials({ ...credentials, login: e.target.value })}
              required
              autoComplete="username"
            />

            <Input
              label="Пароль"
              type="password"
              placeholder="Введите пароль"
              icon={Lock}
              value={credentials.password}
              onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
              required
              autoComplete="current-password"
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={isLoading}
            >
              {isLoading ? 'Вход...' : 'Войти'}
            </Button>
          </form>

          {/* Back to home */}
          <div className="mt-6 text-center">
            <button
              onClick={() => navigate('/')}
              className="text-ios-muted hover:text-white text-sm transition-colors"
            >
              ← Вернуться на главную
            </button>
          </div>
        </div>
      </div>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
};

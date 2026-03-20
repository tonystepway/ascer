import React, { useState } from 'react';
import { AuthModal } from '../components/auth/AuthModal';
import { RegisterSuccess } from '../components/auth/RegisterSuccess';
import { LoginForm } from '../components/auth/LoginForm';
import { QRScanner } from '../components/auth/QRScanner';
import { useUserAuth } from '../hooks/useUserAuth';

type AuthView = 'modal' | 'register-success' | 'login' | 'qr-scanner';

export const AuthPage: React.FC = () => {
  const [view, setView] = useState<AuthView>('modal');
  const [registerData, setRegisterData] = useState<{
    publicId: string;
    secretKey: string;
    qrCode: string;
  } | null>(null);
  
  const { register, signIn, isAuthenticated } = useUserAuth();
  
  // Если уже авторизован - редирект
  if (isAuthenticated) {
    window.location.href = '/';
    return null;
  }
  
  const handleRegister = async () => {
    try {
      const data = await register();
      setRegisterData(data);
      setView('register-success');
    } catch (error: any) {
      console.error('Registration error:', error);
      // Показываем ошибку пользователю
      alert(error.message || 'Ошибка регистрации');
    }
  };
  
  const handleLogin = async (publicId: string) => {
    try {
      await signIn(publicId);
      window.location.href = '/';
    } catch (error) {
      console.error('Login error:', error);
    }
  };
  
  const handleQRScan = (publicId: string) => {
    handleLogin(publicId);
  };
  
  return (
    <>
      {/* Ссылка на админ-панель */}
      <div className="fixed top-4 right-4 z-50">
        <a
          href="/admin/login"
          className="text-white/40 hover:text-white text-sm transition-colors"
        >
          Вход для админа →
        </a>
      </div>

      {view === 'modal' && (
        <AuthModal
          isOpen={true}
          onClose={() => window.history.back()}
          onRegister={handleRegister}
          onLoginClick={() => setView('login')}
        />
      )}
      
      {view === 'register-success' && registerData && (
        <RegisterSuccess
          publicId={registerData.publicId}
          secretKey={registerData.secretKey}
          qrCode={registerData.qrCode}
          onContinue={() => (window.location.href = '/')}
        />
      )}
      
      {view === 'login' && (
        <LoginForm
          onBack={() => setView('modal')}
          onLogin={handleLogin}
          onScanQR={() => setView('qr-scanner')}
        />
      )}
      
      {view === 'qr-scanner' && (
        <QRScanner
          onScan={handleQRScan}
          onClose={() => setView('login')}
        />
      )}
    </>
  );
};

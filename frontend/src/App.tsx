import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { GiveawayDetailPage } from './pages/GiveawayDetailPage';
import { AuthPage } from './pages/AuthPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminGiveawayFormPage } from './pages/AdminGiveawayFormPage';
import { AdminStatsPage } from './pages/AdminStatsPage';
import { useAuthStore } from './store/authStore';
import { LoadingPage } from './components/LoadingSpinner';
import { UserProfile } from './components/auth/UserProfile';

// Защищённый роут для админ-панели (только для админов)
interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuthStore();

  console.log('ProtectedRoute: isLoading=', isLoading, 'isAuthenticated=', isAuthenticated);

  if (isLoading) {
    return <LoadingPage message="Проверка авторизации..." />;
  }

  if (!isAuthenticated) {
    console.log('ProtectedRoute: Redirecting to /admin/login because not authenticated');
    window.location.href = '/admin/login';
    return null;
  }

  return <>{children}</>;
};

// Публичный роут (доступен всем, но с редиректом на главную при ошибках)
interface PublicRouteProps {
  children: React.ReactNode;
}

const PublicRoute: React.FC<PublicRouteProps> = ({ children }) => {
  return <>{children}</>;
};

export const App: React.FC = () => {
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Публичные страницы */}
        <Route path="/" element={<HomePage />} />
        <Route path="/giveaway/:id" element={<GiveawayDetailPage />} />

        {/* Аутентификация и профиль пользователя */}
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/profile" element={<UserProfile />} />

        {/* Админ-панель */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/create"
          element={
            <ProtectedRoute>
              <AdminGiveawayFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/edit/:id"
          element={
            <ProtectedRoute>
              <AdminGiveawayFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/stats"
          element={
            <PublicRoute>
              <AdminStatsPage />
            </PublicRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
};

export default App;

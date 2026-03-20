import { useEffect, useCallback } from 'react';
import { useUserStore } from '../store/user.store';
import { userAPI } from '../lib/user-api';

export const useUserAuth = () => {
  const { user, token, isAuthenticated, login, logout, updateUser, clearUser } = useUserStore();
  
  // Проверка сессии при загрузке
  useEffect(() => {
    if (token && !user) {
      userAPI.getMe()
        .then((userData) => {
          login(token, userData);
        })
        .catch((error) => {
          console.error('Session check failed:', error);
          clearUser();
          localStorage.removeItem('auth_token');
        });
    }
  }, [token, user, login, clearUser]);
  
  // Регистрация
  const register = useCallback(async () => {
    const response = await userAPI.register();
    login(response.token, response.user, response.secretKey);
    return {
      secretKey: response.secretKey,
      qrCode: response.qrCode,
      publicId: response.user.publicId,
    };
  }, [login]);
  
  // Вход
  const signIn = useCallback(async (publicId: string) => {
    const response = await userAPI.login(publicId);
    login(response.token, response.user);
  }, [login]);
  
  // Выход
  const signOut = useCallback(() => {
    logout();
  }, [logout]);
  
  // Обновление настроек
  const updateSettings = useCallback(async (settings: { deviceLimit?: number }) => {
    const userData = await userAPI.updateSettings(settings);
    updateUser(userData);
  }, [updateUser]);
  
  // Удаление аккаунта
  const removeAccount = useCallback(async () => {
    await userAPI.deleteAccount();
    logout();
  }, [logout]);
  
  return {
    user,
    isAuthenticated,
    isLoading: !user && !!token,
    register,
    signIn,
    signOut,
    updateSettings,
    removeAccount,
  };
};

import axios from 'axios';
import type { RegisterResponse, LoginResponse, UserSettings } from '../types';
import { mockUserApi, MOCK_MODE } from './mocks';
import { useMockStatsStore } from '../store/mockStatsStore';
import { checkRegistrationRateLimit } from './rateLimiter';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 секунд таймаут
});

// Добавление токена к запросам
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Обработка ошибок
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Токен недействителен
      localStorage.removeItem('auth_token');
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);

export const userAPI = {
  // Регистрация
  register: async (): Promise<RegisterResponse> => {
    // Проверка rate limit (только в mock-режиме)
    if (MOCK_MODE) {
      const rateLimit = checkRegistrationRateLimit();
      if (!rateLimit.allowed) {
        throw new Error(rateLimit.message || 'Слишком много регистраций');
      }
    }
    
    if (MOCK_MODE) {
      const response = await mockUserApi.register();
      
      // Трекинг регистрации для статистики
      const mockStatsStore = useMockStatsStore.getState();
      mockStatsStore.addUser({
        id: response.user.id,
        publicId: response.user.publicId,
        createdAt: response.user.createdAt,
      });
      
      return response;
    }
    const response = await api.post('/user/register');
    return response.data;
  },

  // Вход по ID
  login: async (publicId: string): Promise<LoginResponse> => {
    if (MOCK_MODE) {
      return mockUserApi.login(publicId);
    }
    const response = await api.post('/user/login', { publicId });
    return response.data;
  },

  // Получение данных пользователя
  getMe: async (): Promise<LoginResponse['user']> => {
    if (MOCK_MODE) {
      return mockUserApi.getMe();
    }
    const response = await api.get('/user/me');
    return response.data;
  },

  // Обновление настроек
  updateSettings: async (settings: UserSettings): Promise<LoginResponse['user']> => {
    if (MOCK_MODE) {
      return mockUserApi.updateSettings(settings);
    }
    const response = await api.patch('/user/settings', settings);
    return response.data;
  },

  // Удаление аккаунта
  deleteAccount: async (): Promise<void> => {
    if (MOCK_MODE) {
      mockUserApi.deleteAccount();
      return;
    }
    await api.delete('/user/account');
  },
};

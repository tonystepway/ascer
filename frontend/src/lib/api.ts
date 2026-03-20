import axios from 'axios';
import type { Giveaway, GiveawayCreateInput, GiveawayUpdateInput, AuthCredentials, RegisterCredentials, AuthResponse, Admin, SuggestionCreateInput, Suggestion } from '../types';
import { mockGiveawaysApi, mockAuthApi, mockUploadApi, mockSuggestionsApi, MOCK_MODE } from './mocks';

const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Добавляем токен к запросам
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Обработка ошибок авторизации
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.log('API: 401 error - removing admin token');
      localStorage.removeItem('admin_token');
      // Если текущая страница не /auth, редиректим на admin login
      if (!window.location.pathname.startsWith('/admin/login')) {
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

// Публичные API (розыгрыши)
export const giveawaysApi = {
  getAll: async (category?: string, search?: string, sort?: string) => {
    if (MOCK_MODE) {
      return mockGiveawaysApi.getAll(category, search, sort);
    }
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (search) params.append('search', search);
    if (sort) params.append('sort', sort);

    const response = await api.get<Giveaway[]>(`/giveaways?${params.toString()}`);
    return response.data;
  },

  getById: async (id: string) => {
    if (MOCK_MODE) {
      return mockGiveawaysApi.getById(id);
    }
    const response = await api.get<Giveaway>(`/giveaways/${id}`);
    return response.data;
  },

  getActive: async () => {
    if (MOCK_MODE) {
      return mockGiveawaysApi.getActive();
    }
    const response = await api.get<Giveaway[]>('/giveaways/active');
    return response.data;
  },
};

// Админ API (CRUD)
export const adminGiveawaysApi = {
  create: async (data: GiveawayCreateInput) => {
    if (MOCK_MODE) {
      return mockGiveawaysApi.create(data);
    }
    const response = await api.post<Giveaway>('/admin/giveaways', data);
    return response.data;
  },

  update: async (id: string, data: GiveawayUpdateInput) => {
    if (MOCK_MODE) {
      return mockGiveawaysApi.update(id, data);
    }
    const response = await api.patch<Giveaway>(`/admin/giveaways/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    if (MOCK_MODE) {
      return mockGiveawaysApi.delete(id);
    }
    await api.delete(`/admin/giveaways/${id}`);
  },

  getAll: async () => {
    if (MOCK_MODE) {
      return mockGiveawaysApi.getAll();
    }
    const response = await api.get<Giveaway[]>('/admin/giveaways');
    return response.data;
  },
};

// Аутентификация
export const authApi = {
  login: async (credentials: AuthCredentials) => {
    if (MOCK_MODE) {
      return mockAuthApi.login(credentials);
    }
    const response = await api.post<AuthResponse>('/admin/login', credentials);
    return response.data;
  },

  register: async (credentials: RegisterCredentials) => {
    if (MOCK_MODE) {
      return mockAuthApi.register(credentials);
    }
    const response = await api.post<AuthResponse>('/admin/register', credentials);
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('admin_token');
    if (!MOCK_MODE) {
      mockAuthApi.logout();
    }
  },

  check: async () => {
    if (MOCK_MODE) {
      return mockAuthApi.check();
    }
    const response = await api.get<Admin>('/admin/me');
    return response.data;
  },
};

// Загрузка изображений
export const uploadApi = {
  uploadImage: async (file: File) => {
    if (MOCK_MODE) {
      return mockUploadApi.uploadImage(file);
    }
    const formData = new FormData();
    formData.append('image', file);

    const response = await api.post<{ url: string }>('/admin/upload', formData);
    return response.data.url;
  },
};

// Предложения розыгрышей
export const suggestionsApi = {
  create: async (data: SuggestionCreateInput) => {
    if (MOCK_MODE) {
      return mockSuggestionsApi.create(data);
    }
    const response = await api.post<{ message: string; suggestion: Suggestion }>('/suggestions', data);
    return response.data;
  },

  getUserSuggestions: async () => {
    if (MOCK_MODE) {
      return mockSuggestionsApi.getUserSuggestions();
    }
    const response = await api.get<Suggestion[]>('/suggestions/user');
    return response.data;
  },
};

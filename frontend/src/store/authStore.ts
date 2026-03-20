import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { authApi } from '../lib/api';
import type { Admin, AuthCredentials, RegisterCredentials } from '../types';

interface AuthState {
  admin: Admin | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: AuthCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  clearError: () => void;
  error: string | null;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      admin: null,
      isAuthenticated: false,
      isLoading: true,
      error: null,

      login: async (credentials: AuthCredentials) => {
        try {
          set({ isLoading: true, error: null });
          const response = await authApi.login(credentials);
          localStorage.setItem('admin_token', response.token);
          set({ admin: response.admin, isAuthenticated: true, isLoading: false });
        } catch (err: any) {
          set({
            error: err.response?.data?.message || 'Ошибка входа',
            isLoading: false
          });
          throw err;
        }
      },

      register: async (credentials: RegisterCredentials) => {
        try {
          set({ isLoading: true, error: null });
          const response = await authApi.register(credentials);
          localStorage.setItem('admin_token', response.token);
          set({ admin: response.admin, isAuthenticated: true, isLoading: false });
        } catch (err: any) {
          set({
            error: err.response?.data?.message || 'Ошибка регистрации',
            isLoading: false
          });
          throw err;
        }
      },

      logout: () => {
        authApi.logout();
        localStorage.removeItem('admin_token');
        set({ admin: null, isAuthenticated: false, error: null });
      },

      checkAuth: async () => {
        const token = localStorage.getItem('admin_token');
        
        // Если токена нет, проверяем сохранённое состояние
        if (!token) {
          const state = get();
          if (state.isAuthenticated) {
            // Токен удалён, но состояние ещё true - очищаем
            console.log('AuthStore: Token missing, clearing auth state');
            set({ isAuthenticated: false, admin: null, isLoading: false });
          } else {
            set({ isLoading: false });
          }
          return;
        }

        // Если уже авторизованы, не проверяем повторно (кеширование)
        if (get().isAuthenticated) {
          console.log('AuthStore: Already authenticated, skipping check');
          set({ isLoading: false });
          return;
        }

        try {
          console.log('AuthStore: Checking auth with backend...');
          const admin = await authApi.check();
          set({ admin, isAuthenticated: true, isLoading: false });
          console.log('AuthStore: Auth successful');
        } catch (error) {
          console.log('AuthStore: Auth check failed, clearing token');
          localStorage.removeItem('admin_token');
          set({ isAuthenticated: false, admin: null, isLoading: false });
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'admin-auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        admin: state.admin,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

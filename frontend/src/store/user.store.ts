import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '../types';

interface UserState {
  user: User & { avatarId?: number | null } | null;
  token: string | null;
  secretKey: string | null;  // Secret Key для генерации QR
  isAuthenticated: boolean;

  // Actions
  login: (token: string, user: User, secretKey?: string) => void;
  logout: () => void;
  updateUser: (user: Partial<User> & { avatarId?: number | null }) => void;
  clearUser: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      secretKey: null,
      isAuthenticated: false,

      login: (token, user, secretKey) => {
        localStorage.setItem('auth_token', token);
        set({
          token,
          user,
          secretKey: secretKey || null,
          isAuthenticated: true,
        });
      },

      logout: () => {
        localStorage.removeItem('auth_token');
        set({
          user: null,
          token: null,
          secretKey: null,
          isAuthenticated: false,
        });
      },

      updateUser: (userData) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...userData } : null,
        }));
      },

      clearUser: () => {
        set({
          user: null,
          token: null,
          secretKey: null,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: 'user-storage',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        secretKey: state.secretKey,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

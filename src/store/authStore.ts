import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { AuthUser, UserRole } from '@/types/auth.types';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  /** Timestamp UTC en ms cuando expira el accessToken (null = desconocido) */
  tokenExpiresAt: number | null;
  /** true una vez que zustand/persist rehydrató del localStorage */
  isHydrated: boolean;

  // Actions
  setTokens: (accessToken: string, refreshToken: string, expiresIn?: number) => void;
  setUser: (user: AuthUser) => void;
  setAuth: (
    accessToken: string,
    refreshToken: string,
    user: AuthUser,
    expiresIn?: number
  ) => void;
  logout: () => void;
  setHydrated: () => void;

  // Derived helpers
  isAdmin: () => boolean;
  isTokenExpired: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
      tokenExpiresAt: null,
      isHydrated: false,

      setTokens: (accessToken, refreshToken, expiresIn) =>
        set({
          accessToken,
          refreshToken,
          tokenExpiresAt: expiresIn ? Date.now() + expiresIn * 1000 : null,
        }),

      setUser: (user) => set({ user, isAuthenticated: true }),

      setAuth: (accessToken, refreshToken, user, expiresIn) =>
        set({
          accessToken,
          refreshToken,
          user,
          isAuthenticated: true,
          tokenExpiresAt: expiresIn ? Date.now() + expiresIn * 1000 : null,
        }),

      logout: () =>
        set({
          accessToken: null,
          refreshToken: null,
          user: null,
          isAuthenticated: false,
          tokenExpiresAt: null,
        }),

      setHydrated: () => set({ isHydrated: true }),

      isAdmin: () => get().user?.rol === ('ADMIN' as UserRole),

      isTokenExpired: () => {
        const { tokenExpiresAt } = get();
        if (!tokenExpiresAt) return false;
        // Margen de 30 s para evitar edge cases de red
        return Date.now() > tokenExpiresAt - 30_000;
      },
    }),
    {
      name: 'nymeria-auth',
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        tokenExpiresAt: state.tokenExpiresAt,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    }
  )
);

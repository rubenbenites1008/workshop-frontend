import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import { authApi } from '@/api/authApi';
import { useAuthStore } from '@/store/authStore';
import { getGoogleAuthUrl } from '@/utils/googleAuth';
import { ROUTES } from '@/constants';

export function useAuth() {
  const store    = useAuthStore();
  const navigate = useNavigate();

  const loginWithGoogle = useCallback(() => {
    window.location.href = getGoogleAuthUrl();
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Error del backend al invalidar — igual limpiamos estado local
    } finally {
      store.logout();
      navigate(ROUTES.HOME, { replace: true });
      toast.success('Sesión cerrada.');
    }
  }, [store, navigate]);

  return {
    user:            store.user,
    isAuthenticated: store.isAuthenticated,
    isAdmin:         store.isAdmin(),
    isHydrated:      store.isHydrated,
    loginWithGoogle,
    logout,
  };
}

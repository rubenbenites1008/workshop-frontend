import { useQuery } from '@tanstack/react-query';

import { authApi } from '@/api/authApi';
import { useAuthStore } from '@/store/authStore';

const CURRENT_USER_KEY = ['auth', 'me'] as const;

/**
 * Obtiene y mantiene sincronizados los datos del usuario autenticado
 * con el backend. Solo activo cuando hay sesión.
 *
 * Útil para refrescar nombre/email/rol sin hacer logout.
 */
export function useCurrentUser() {
  const { isAuthenticated, accessToken } = useAuthStore();
  const setUser = useAuthStore((s) => s.setUser);

  const query = useQuery({
    queryKey: CURRENT_USER_KEY,
    queryFn: async () => {
      const user = await authApi.getCurrentUser();
      // Sincroniza el store con lo que devuelve el backend
      setUser(user);
      return user;
    },
    enabled: isAuthenticated && Boolean(accessToken),
    staleTime: 1000 * 60 * 10, // 10 min — los datos del user cambian poco
    retry: 1,
  });

  return {
    // Mientras carga/reintenta, mostramos el usuario cacheado para evitar parpadeos.
    // Pero si la query terminó en error confirmado, no fingimos que todo esta bien.
    user:      query.data ?? (query.isError ? null : useAuthStore.getState().user),
    isLoading: query.isLoading,
    isError:   query.isError,
    refetch:   query.refetch,
  };
}
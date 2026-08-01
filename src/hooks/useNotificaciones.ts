import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { notificacionesApi } from '@/api/notificacionesApi';
import { useAuth } from '@/hooks/useAuth';
import { QUERY_KEYS } from '@/constants';

const POLL_INTERVAL_MS = 45_000; // 45s — suficiente para sentirse "al día" sin abusar del backend

export function useNotificacionesNoLeidasCount() {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: QUERY_KEYS.NOTIFICACIONES_COUNT,
    queryFn:  () => notificacionesApi.contarNoLeidas(),
    enabled:  isAuthenticated,
    refetchInterval: POLL_INTERVAL_MS,
    select: (data) => data.noLeidas,
  });
}

export function useNotificaciones(limit = 10, enabled = true) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: [...QUERY_KEYS.NOTIFICACIONES, limit] as const,
    queryFn:  () => notificacionesApi.listar(limit),
    enabled:  isAuthenticated && enabled,
  });
}

export function useMarcarNotificacionesLeidas() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => notificacionesApi.marcarLeidas(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.NOTIFICACIONES });
      queryClient.setQueryData(QUERY_KEYS.NOTIFICACIONES_COUNT, { noLeidas: 0 });
    },
  });
}
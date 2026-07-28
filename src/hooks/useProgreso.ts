import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { progresoApi } from '@/api/progresoApi';
import { useProgresoStore } from '@/store/progresoStore';
import { QUERY_KEYS } from '@/constants';

export function useProgreso(claseId: string) {
  return useQuery({
    queryKey: QUERY_KEYS.PROGRESO(claseId),
    queryFn:  () => progresoApi.obtener(claseId),
    enabled:  Boolean(claseId),
  });
}

export function useCompletarLeccion(claseId: string) {
  const queryClient   = useQueryClient();
  const marcarLocal   = useProgresoStore((s) => s.marcarLeccionCompletada);

  return useMutation({
    mutationFn: (leccionId: string) =>
      progresoApi.completarLeccion(claseId, leccionId),

    onMutate: (leccionId) => {
      // Optimistic update local
      marcarLocal(claseId, leccionId);
    },

    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PROGRESO(claseId) });
    },

    onError: () => {
      toast.error('No se pudo guardar el progreso.');
    },
  });
}

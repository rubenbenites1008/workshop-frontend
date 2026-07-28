// src/hooks/useValoraciones.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { reviewsApi } from '@/api/reviewsApi';
import { QUERY_KEYS } from '@/constants';
import type { CrearValoracionPayload } from '@/types/review.types';

/**
 * Obtiene todas las valoraciones de una clase.
 * Endpoint público — no requiere autenticación.
 */
export function useValoraciones(claseId: string) {
  return useQuery({
    queryKey: QUERY_KEYS.REVIEWS(claseId),
    queryFn: () => reviewsApi.listarPorClase(claseId),
    enabled: Boolean(claseId),
  });
}

/**
 * Crea una valoración para una clase.
 * Requiere autenticación y acceso verificado.
 */
export function useCrearValoracion(claseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CrearValoracionPayload) => reviewsApi.crear(payload),

    onSuccess: () => {
      // Refrescar la lista de valoraciones y el detalle de la clase (rating actualizado)
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.REVIEWS(claseId) });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CLASE_DETALLE(claseId) });
      toast.success('¡Valoración enviada! Gracias por tu opinión.');
    },

    onError: (error: unknown) => {
      const msg = error instanceof Error
        ? error.message
        : 'No se pudo enviar la valoración.';
      toast.error(msg);
    },
  });
}
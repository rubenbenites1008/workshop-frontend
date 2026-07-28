// src/hooks/useVideo.ts
import { useQuery } from '@tanstack/react-query';
import { videoApi } from '@/api/videoApi';

/**
 * Hook para obtener la URL firmada de Bunny de una lección.
 *
 * - staleTime: la URL es válida 2 horas, React Query la refresca
 *   automáticamente antes de que expire gracias al BunnyPlayer.
 * - retry: 1 intento extra si falla (ej: token expirado).
 * - enabled: solo corre si hay leccionId.
 */
export function useVideo(leccionId: string | undefined) {
  return useQuery({
    queryKey: ['video', leccionId],
    queryFn: () => videoApi.obtenerVideo(leccionId!),
    enabled: !!leccionId,
    staleTime: 90 * 60 * 1000,  // 90 minutos (la URL dura 2h, refrescamos antes)
    retry: 1,
  });
}
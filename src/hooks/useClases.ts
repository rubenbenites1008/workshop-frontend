import { useQuery } from '@tanstack/react-query';

import { clasesApi } from '@/api/clasesApi';
import { QUERY_KEYS } from '@/constants';

export function useClases(search?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.CLASES(search),
    queryFn:  () => clasesApi.listar(search),
  });
}

export function useClaseDetalle(id: string) {
  return useQuery({
    queryKey: QUERY_KEYS.CLASE_DETALLE(id),
    queryFn:  () => clasesApi.obtener(id),
    enabled:  Boolean(id),
  });
}

export function useLeccionesClase(id: string, enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.CLASE_LECCIONES(id),
    queryFn:  () => clasesApi.listarLecciones(id),
    enabled:  Boolean(id) && enabled,
  });
}

export function useMisClases() {
  return useQuery({
    queryKey: QUERY_KEYS.MIS_CLASES,
    queryFn:  clasesApi.misClases,
  });
}

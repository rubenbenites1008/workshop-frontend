import { apiGet } from '@/utils/apiHelper';
import type { ClaseDetalle, ClaseResumen, Leccion } from '@/types/clase.types';

export const clasesApi = {
  listar: (search?: string): Promise<ClaseResumen[]> => {
    const params = new URLSearchParams();

    if (search?.trim()) params.set('search', search.trim());

    const query = params.toString() ? `?${params.toString()}` : '';
    return apiGet<ClaseResumen[]>(`/api/classes${query}`);
  },

  obtener: (id: string): Promise<ClaseDetalle> =>
    apiGet<ClaseDetalle>(`/api/classes/${id}`),

  listarLecciones: (id: string): Promise<Leccion[]> =>
    apiGet<Leccion[]>(`/api/lessons/class/${id}`),

  misClases: (): Promise<ClaseResumen[]> =>
    apiGet<ClaseResumen[]>('/api/classes/my-classes'),
};

import { apiGet } from '@/utils/apiHelper';
import type { NivelClase } from '@/types/auth.types';
import type { ClaseDetalle, ClaseResumen } from '@/types/clase.types';

export const clasesApi = {
  listar: (nivel?: NivelClase): Promise<ClaseResumen[]> => {
    const query = nivel ? `?nivel=${nivel}` : '';
    return apiGet<ClaseResumen[]>(`/api/classes${query}`);
  },

  obtener: (id: string): Promise<ClaseDetalle> =>
    apiGet<ClaseDetalle>(`/api/classes/${id}`),

  misClases: (): Promise<ClaseResumen[]> =>
    apiGet<ClaseResumen[]>('/api/classes/my-classes'),
};

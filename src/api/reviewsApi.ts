import { apiGet, apiPost } from '@/utils/apiHelper';
import type { CrearValoracionPayload, Valoracion } from '@/types/review.types';

export const reviewsApi = {
  listarPorClase: (claseId: string): Promise<Valoracion[]> =>
    apiGet<Valoracion[]>(`/api/reviews/class/${claseId}`),

  crear: (payload: CrearValoracionPayload): Promise<Valoracion> =>
    apiPost<Valoracion>('/api/reviews', payload),
};

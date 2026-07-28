import { apiGet, apiPost } from '@/utils/apiHelper';
import type { ProgresoDetallado } from '@/types/progreso.types';

export const progresoApi = {
  obtener: (claseId: string): Promise<ProgresoDetallado> =>
    apiGet<ProgresoDetallado>(`/api/progress/${claseId}`),

  completarLeccion: (claseId: string, leccionId: string): Promise<ProgresoDetallado> =>
    apiPost<ProgresoDetallado>(`/api/progress/complete-lesson`, { claseId, leccionId }),
};

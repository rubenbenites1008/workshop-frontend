import { apiGet } from '@/utils/apiHelper';

export interface VideoInfo {
  leccionId: string;
  videoUrl: string;      // URL firmada de Bunny — expira según expiresAt
  thumbnailUrl: string;  // Thumbnail autogenerado por Bunny
  titulo: string;
  expiresAt: number;     // Unix timestamp — el frontend refresca antes de esta hora
}


export const videoApi = {
  /**
   * Obtiene la URL firmada de Bunny para reproducir una lección.
   * Requiere autenticación — el backend valida la compra.
   */
  obtenerVideo: (leccionId: string): Promise<VideoInfo> =>
    apiGet<VideoInfo>(`/api/video/${leccionId}`),
};
 
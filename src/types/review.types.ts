export interface Valoracion {
  id: string;
  usuarioId: string;
  claseId: string;
  puntuacion: number;
  comentario: string;
  creadoEn: string;
}

export interface CrearValoracionPayload {
  claseId: string;
  puntuacion: number;
  comentario: string;
}

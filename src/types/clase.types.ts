export interface ClaseResumen {
  id: string;
  titulo: string;
  descripcionCorta: string;
  etiquetas: string[];
  precio: number;
  thumbnailUrl: string | null;
  ratingPromedio: number;
  totalValoraciones: number;
  totalEstudiantes: number;
  creadoEn?: string;
}

export interface Leccion {
  id?: string;
  leccionId?: string;
  titulo: string;
  descripcion: string;
  orden: number;
  duracionFormateada: string;
  thumbnailUrl: string | null;
}

export interface ClaseDetalle extends ClaseResumen {
  descripcion: string;
  teaserUrl: string | null;
  creadoEn: string;
  lecciones: Leccion[];
}

export interface VideoInfo {
  leccionId: string;
  videoId: string;
  titulo: string;
}

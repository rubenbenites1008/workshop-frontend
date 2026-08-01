import type { NivelClase } from '@/types/auth.types';

export interface ClaseResumen {
  id: string;
  titulo: string;
  descripcionCorta: string;
  precio: number;
  thumbnailUrl: string | null;
  nivel: NivelClase | null;
  ratingPromedio: number;
  totalValoraciones: number;
  totalEstudiantes: number;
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

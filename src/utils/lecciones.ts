import type { Leccion } from '@/types/clase.types';

export function getLeccionId(leccion: Pick<Leccion, 'id' | 'leccionId'>): string | undefined {
  return leccion.id ?? leccion.leccionId;
}

export function sortLecciones(lecciones: Leccion[]): Leccion[] {
  return [...lecciones].sort((a, b) => a.orden - b.orden);
}

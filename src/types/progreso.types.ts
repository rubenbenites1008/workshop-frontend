export interface ProgresoDetallado {
  usuarioId: string;
  claseId: string;
  porcentaje: number;
  completado: boolean;
  ultimaLeccionId: string | null;
  ultimaLeccionTitulo: string | null;
  totalLecciones: number;
  leccionesVistas: number;
  actualizadoEn: string | null;
}

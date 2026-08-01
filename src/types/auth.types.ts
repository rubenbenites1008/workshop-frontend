export type UserRole = 'ADMIN' | 'ESTUDIANTE';
export type NivelClase = 'BASICO' | 'INTERMEDIO' | 'AVANZADO';

export type ExperienciaArte = 'SOY_NUEVO' | 'CONOCIMIENTO_PREVIO' | 'CONOCIMIENTO_TOTAL';
export type EjemplaresRealizados = 'NINGUNO' | 'POCOS' | 'CONSTANTE_PRODUCCION';
export type TiempoExperiencia = 'NUNCA' | 'MENOS_1_ANIO' | 'MAS_2_ANIOS';

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  email: string;
  nombre: string;
  fotoUrl?: string | null;
  rol: UserRole;
  nivelRecomendado: NivelClase | null;
  formularioNivelCompletado: boolean;
  formularioNivelPendiente: boolean;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}

export interface AuthUser {
  id?: string;
  email: string;
  nombre: string;
  rol: UserRole;
  fotoUrl?: string | null;
  nivelRecomendado: NivelClase | null;
  formularioNivelCompletado: boolean;
}

export interface CompletarFormularioNivelPayload {
  experienciaArte: ExperienciaArte;
  ejemplaresRealizados: EjemplaresRealizados;
  tiempoExperiencia: TiempoExperiencia;
}

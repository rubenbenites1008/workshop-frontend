export type UserRole = 'ADMIN' | 'ESTUDIANTE';

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  email: string;
  nombre: string;
  fotoUrl?: string | null;
  rol: UserRole;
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
}

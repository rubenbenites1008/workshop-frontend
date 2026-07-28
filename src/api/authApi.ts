import axios from 'axios';

import axiosClient from './axiosClient';
import type { ApiResponse } from '@/types/api.types';
import type {
  AuthResponse,
  AuthUser,
  CompletarFormularioNivelPayload,
  RefreshTokenResponse,
} from '@/types/auth.types';

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

export const authApi = {
  /** Intercambia el code de Google por tokens JWT */
  googleLogin: async (code: string): Promise<AuthResponse> => {
    const { data } = await axiosClient.post<ApiResponse<AuthResponse>>(
      '/api/auth/google-login',
      { authorizationCode : code }
    );
    return data.data;
  },

  /** Refresca el accessToken usando el refreshToken */
  refreshToken: async (refreshToken: string): Promise<RefreshTokenResponse> => {
    // Llamada directa — evita el interceptor para no crear loop
    const { data } = await axios.post<ApiResponse<RefreshTokenResponse>>(
      `${BASE_URL}/api/auth/refresh`,
      { refreshToken }
    );
    return data.data;
  },

  /** Devuelve los datos del usuario autenticado actual */
  getCurrentUser: async (): Promise<AuthUser> => {
    const { data } = await axiosClient.get<ApiResponse<AuthUser>>('/api/users/me');
    return data.data;
  },

  /** Guarda el formulario inicial y devuelve el perfil actualizado */
  completarFormularioNivel: async (
    payload: CompletarFormularioNivelPayload
  ): Promise<AuthUser> => {
    const { data } = await axiosClient.post<ApiResponse<AuthUser>>(
      '/api/users/me/level-form',
      payload
    );
    return data.data;
  },

  /** Invalida los tokens en el backend */
  logout: async (): Promise<void> => {
    await axiosClient.post('/api/auth/logout');
  },
};

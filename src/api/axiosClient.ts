import axios, { type AxiosRequestConfig } from 'axios';

import { useAuthStore } from '@/store/authStore';

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

const axiosClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
});

// ── Cola de requests que esperan el refresh ───────────────────────────────────
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null) {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token!)));
  failedQueue = [];
}

// ── Request interceptor: Bearer token ────────────────────────────────────────
axiosClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken;
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor: auto-refresh en 401 ────────────────────────────────
axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config as AxiosRequestConfig & { _retry?: boolean };

    // Intentar refresh únicamente si es 401 (no autenticado: token ausente,
    // inválido o expirado — ver JwtAuthenticationEntryPoint en el backend).
    // Un 403 significa "estás autenticado pero no tienes permiso sobre ESTE
    // recurso" (ej. una clase que no compraste) — no implica sesión inválida,
    // así que no debe disparar un refresh ni un logout.
    const status = error.response?.status;
    if (status !== 401 || original._retry) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      // Ya hay un refresh en curso — encolar la request
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((token) => {
        if (original.headers) {
          original.headers['Authorization'] = `Bearer ${token}`;
        }
        return axiosClient(original);
      });
    }

    original._retry = true;
    isRefreshing = true;

    const refreshToken = useAuthStore.getState().refreshToken;

    if (!refreshToken) {
      useAuthStore.getState().logout();
      isRefreshing = false;
      return Promise.reject(error);
    }

    try {
      // Llamada directa con axios (no axiosClient) para evitar loops
      const { data } = await axios.post<{
        data: { accessToken: string; refreshToken: string; expiresIn?: number };
      }>(`${BASE_URL}/api/auth/refresh`, { refreshToken });

      const { accessToken, refreshToken: newRefresh, expiresIn } = data.data;

      useAuthStore.getState().setTokens(accessToken, newRefresh, expiresIn);
      axiosClient.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;

      processQueue(null, accessToken);

      if (original.headers) {
        original.headers['Authorization'] = `Bearer ${accessToken}`;
      }
      return axiosClient(original);
    } catch (refreshError) {
      processQueue(refreshError, null);
      useAuthStore.getState().logout();
      // Redirigir a home sin usar react-router (fuera de React context)
      if (typeof window !== 'undefined') window.location.href = '/';
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default axiosClient;
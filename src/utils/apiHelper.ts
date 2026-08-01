import axiosClient from '@/api/axiosClient';
import type { ApiResponse } from '@/types/api.types';

/**
 * GET genérico — desenvuelve ApiResponse<T> y retorna T directamente.
 */
export async function apiGet<T>(url: string): Promise<T> {
  const { data } = await axiosClient.get<ApiResponse<T>>(url);
  return data.data;
}

/**
 * POST genérico — desenvuelve ApiResponse<T> y retorna T directamente.
 */
export async function apiPost<T>(url: string, body?: unknown): Promise<T> {
  const { data } = await axiosClient.post<ApiResponse<T>>(url, body);
  return data.data;
}

/**
 * PUT genérico — desenvuelve ApiResponse<T> y retorna T directamente.
 */
export async function apiPut<T>(url: string, body?: unknown): Promise<T> {
  const { data } = await axiosClient.put<ApiResponse<T>>(url, body);
  return data.data;
}

/**
 * PATCH genérico — desenvuelve ApiResponse<T> y retorna T directamente.
 */
export async function apiPatch<T>(url: string, body?: unknown): Promise<T> {
  const { data } = await axiosClient.patch<ApiResponse<T>>(url, body);
  return data.data;
}

/**
 * DELETE genérico — desenvuelve ApiResponse<T> y retorna T directamente.
 */
export async function apiDelete<T>(url: string): Promise<T> {
  const { data } = await axiosClient.delete<ApiResponse<T>>(url);
  return data.data;
}

/**
 * Extrae el mensaje de error de una respuesta del backend o de Axios.
 */
export function extractErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'response' in error) {
    const axiosError = error as { response?: { data?: { message?: string } } };
    return axiosError.response?.data?.message ?? 'Error inesperado';
  }
  if (error instanceof Error) return error.message;
  return 'Error inesperado';
}
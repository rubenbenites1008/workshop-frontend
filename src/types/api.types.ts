// ─────────────────────────────────────────────
// Wrapper genérico que envuelve TODAS las respuestas del backend
// ─────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string | null;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

export interface ApiError {
  success: false;
  message: string;
  timestamp: string;
  status?: number;
}

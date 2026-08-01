import { apiGet, apiPatch, apiPost, apiDelete } from '@/utils/apiHelper';

export type PlataformaPush = 'WEB' | 'ANDROID' | 'IOS';

export interface PushSubscriptionDto {
  id: string;
  plataforma: PlataformaPush;
  creadoEn: string;
}

export type TipoNotificacion =
  | 'COMPRA_REGISTRADA'
  | 'COMPRA_VERIFICADA'
  | 'COMPRA_RECHAZADA'
  | 'BIENVENIDA';

export interface NotificacionDto {
  id: string;
  tipo: TipoNotificacion;
  titulo: string;
  mensaje: string;
  leida: boolean;
  referenciaId: string | null;
  referenciaTipo: string | null;
  creadoEn: string;
}

export const notificacionesApi = {
  registrarPush: (token: string, plataforma: PlataformaPush = 'WEB'): Promise<PushSubscriptionDto> =>
    apiPost<PushSubscriptionDto>('/api/notifications/push-subscriptions', { token, plataforma }),

  eliminarPush: (token: string): Promise<void> =>
    apiDelete<void>(`/api/notifications/push-subscriptions?token=${encodeURIComponent(token)}`),

  // ── Campana de notificaciones ──────────────────────────────────────────────
  listar: (limit = 10): Promise<NotificacionDto[]> =>
    apiGet<NotificacionDto[]>(`/api/notificaciones?limit=${limit}`),

  contarNoLeidas: (): Promise<{ noLeidas: number }> =>
    apiGet<{ noLeidas: number }>('/api/notificaciones/no-leidas/count'),

  marcarLeidas: (): Promise<void> =>
    apiPatch<void>('/api/notificaciones/marcar-leidas'),
};
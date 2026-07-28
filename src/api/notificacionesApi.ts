import { apiPost, apiDelete } from '@/utils/apiHelper';

export type PlataformaPush = 'WEB' | 'ANDROID' | 'IOS';

export interface PushSubscriptionDto {
  id: string;
  plataforma: PlataformaPush;
  creadoEn: string;
}

export const notificacionesApi = {
  registrarPush: (token: string, plataforma: PlataformaPush = 'WEB'): Promise<PushSubscriptionDto> =>
    apiPost<PushSubscriptionDto>('/api/notifications/push-subscriptions', { token, plataforma }),

  eliminarPush: (token: string): Promise<void> =>
    apiDelete<void>(`/api/notifications/push-subscriptions?token=${encodeURIComponent(token)}`),
};
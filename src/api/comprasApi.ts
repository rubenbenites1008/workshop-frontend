import { apiGet, apiPost } from '@/utils/apiHelper';
import axiosClient from '@/api/axiosClient';
import type { ApiResponse } from '@/types/api.types';
import type {
  CheckoutPreference,
  Compra,
  CrearCheckoutPreferencePayload,
  MembershipPlan,
  RegistrarCompraPayload,
} from '@/types/compra.types';

export const comprasApi = {
  // Estudiante
  misCursos: (): Promise<Compra[]> =>
    apiGet<Compra[]>('/api/purchases/my-courses'),

  registrar: (payload: RegistrarCompraPayload): Promise<Compra> =>
    apiPost<Compra>('/api/purchases', payload),

  crearCheckoutMercadoPago: (payload: CrearCheckoutPreferencePayload): Promise<CheckoutPreference> =>
    apiPost<CheckoutPreference>('/api/purchases/checkout/mercado-pago', payload),

  planesMembresia: (pais: string): Promise<MembershipPlan[]> =>
    apiGet<MembershipPlan[]>(`/api/purchases/membership-plans?pais=${encodeURIComponent(pais)}`),

  // Admin
  listarTodas: (): Promise<Compra[]> =>
    apiGet<Compra[]>('/api/admin/purchases/all'),

  aprobar: (id: string): Promise<Compra> =>
    apiPost<Compra>(`/api/admin/purchases/${id}/verify`),

  rechazar: async (id: string, motivo: string): Promise<Compra> => {
    const { data } = await axiosClient.post<ApiResponse<Compra>>(
      `/api/admin/purchases/${id}/reject`,
      { motivo }
    );
    return data.data;
  },
};

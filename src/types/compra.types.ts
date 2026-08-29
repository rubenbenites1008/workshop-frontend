// src/types/compra.types.ts
 
export type EstadoCompra = 'PENDIENTE' | 'VERIFICADO' | 'RECHAZADO';
 
export interface Compra {
  compraId: string;
  estado: EstadoCompra;
  monto: number;
  accesoOtorgado: boolean;
  creadoEn: string;
 
  // Datos de pago
  numeroOperacion?: string | null;
  comprobanteUrl?: string | null;
  proveedorPago?: string | null;
  mercadoPagoPreferenceId?: string | null;
  mercadoPagoPaymentId?: string | null;
  mercadoPagoStatus?: string | null;
  tipoCompra?: 'CLASE' | 'MEMBRESIA' | string | null;
  pais?: string | null;
  moneda?: string | null;
  planDuracionDias?: number | null;
  accesoExpiraEn?: string | null;
 
  // Datos del estudiante (poblados por el backend en el endpoint admin)
  usuarioId: string | null;
  usuarioNombre: string | null;
  usuarioEmail: string | null;
 
  // Datos de la clase
  claseId: string | null;
  claseTitulo: string;
  claseDescripcionCorta: string;
  claseThumbnailUrl: string | null;
  claseRatingPromedio: number | null;
}
 
export interface RegistrarCompraPayload {
  claseId: string;
  monto: number;
  numeroOperacion: string;
  comprobanteUrl: string;
}

export interface CrearCheckoutPreferencePayload {
  pais: string;
  duracionDias: number;
}

export interface MembershipPlan {
  id: string;
  pais: string;
  moneda: string;
  duracionDias: number;
  precio: number;
  nombre: string;
}

export interface CheckoutPreference {
  compraId: string;
  preferenceId?: string | null;
  initPoint?: string | null;
  sandboxInitPoint?: string | null;
  estado: EstadoCompra;
  accesoOtorgado: boolean;
}

export interface VerificarCompraPayload {
  compraId: string;
  estado: 'VERIFICADO' | 'RECHAZADO';
  motivoRechazo?: string;
}

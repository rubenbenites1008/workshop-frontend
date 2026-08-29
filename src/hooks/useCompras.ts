import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { comprasApi } from '@/api/comprasApi';
import { QUERY_KEYS } from '@/constants';
import type { CrearCheckoutPreferencePayload, RegistrarCompraPayload } from '@/types/compra.types';

// ── Estudiante ────────────────────────────────────────────────────────────────

export function useMisCompras(enabled: boolean = true) {
  return useQuery({
    queryKey: QUERY_KEYS.MIS_COMPRAS,
    queryFn:  comprasApi.misCursos,
    enabled,
  });
}

export function useRegistrarCompra() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RegistrarCompraPayload) => comprasApi.registrar(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MIS_COMPRAS });
      toast.success('Compra registrada. Estamos verificando tu pago.');
    },
    onError: (err: unknown) => {
      const msg = extractMsg(err) ?? 'No se pudo registrar la compra.';
      toast.error(msg);
    },
  });
}

export function useCrearCheckoutMercadoPago() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CrearCheckoutPreferencePayload) =>
      comprasApi.crearCheckoutMercadoPago(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MIS_COMPRAS });
    },
    onError: (err: unknown) => {
      const msg = extractMsg(err) ?? 'No se pudo iniciar el pago con Mercado Pago.';
      toast.error(msg);
    },
  });
}

export function usePlanesMembresia(pais: string) {
  return useQuery({
    queryKey: ['membership-plans', pais],
    queryFn: () => comprasApi.planesMembresia(pais),
    staleTime: 1000 * 60 * 10,
  });
}

// ── Admin ─────────────────────────────────────────────────────────────────────

export function useAdminCompras() {
  return useQuery({
    queryKey: QUERY_KEYS.ADMIN_COMPRAS,
    queryFn:  comprasApi.listarTodas,
    refetchInterval: 60_000, // refresca cada minuto en background
  });
}

export function useAprobarCompra() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => comprasApi.aprobar(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN_COMPRAS });
      toast.success('Compra aprobada. El estudiante ya tiene acceso.');
    },
    onError: (err: unknown) => {
      toast.error(extractMsg(err) ?? 'No se pudo aprobar la compra.');
    },
  });
}

export function useRechazarCompra() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, motivo }: { id: string; motivo: string }) =>
      comprasApi.rechazar(id, motivo),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN_COMPRAS });
      toast.success('Compra rechazada.');
    },
    onError: (err: unknown) => {
      toast.error(extractMsg(err) ?? 'No se pudo rechazar la compra.');
    },
  });
}

// ── Helper ────────────────────────────────────────────────────────────────────
function extractMsg(err: unknown): string | undefined {
  if (err && typeof err === 'object' && 'response' in err) {
    const e = err as { response?: { data?: { message?: string } } };
    return e.response?.data?.message;
  }
  return undefined;
}

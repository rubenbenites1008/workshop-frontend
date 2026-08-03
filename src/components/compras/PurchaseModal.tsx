import { CreditCardIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import { toast } from 'sonner';

import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { useCrearCheckoutMercadoPago } from '@/hooks/useCompras';
import type { ClaseResumen } from '@/types/clase.types';

interface Props {
  clase: ClaseResumen;
  isOpen: boolean;
  onClose: () => void;
}

export function PurchaseModal({ clase, isOpen, onClose }: Props) {
  const { mutate: crearCheckout, isPending } = useCrearCheckoutMercadoPago();

  const handleMercadoPagoCheckout = () => {
    crearCheckout(
      { claseId: clase.id },
      {
        onSuccess: (checkout) => {
          if (checkout.accesoOtorgado) {
            toast.success('Clase activada en tu biblioteca.');
            onClose();
            return;
          }

          const checkoutUrl = checkout.sandboxInitPoint ?? checkout.initPoint;
          if (!checkoutUrl) {
            toast.error('Mercado Pago no devolvio un enlace de pago.');
            return;
          }

          window.location.assign(checkoutUrl);
        },
      }
    );
  };

  return (
    <Modal open={isOpen} onClose={onClose} title="Finalizar compra" className="max-w-2xl">
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="overflow-hidden rounded-lg border border-surface-border bg-surface-tertiary">
          <div className="aspect-video bg-surface-border">
            {clase.thumbnailUrl ? (
              <img src={clase.thumbnailUrl} alt={clase.titulo} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-end p-4">
                <span className="font-display text-2xl text-ink-disabled">Nymeria</span>
              </div>
            )}
          </div>
          <div className="p-4">
            <p className="text-xs uppercase tracking-[0.16em] text-brand-300">Clase seleccionada</p>
            <h3 className="mt-2 font-displayMerriweather text-xl font-medium leading-tight text-ink-primary">
              {clase.titulo}
            </h3>
            <div className="mt-4 border-t border-surface-border pt-4">
              <p className="text-xs text-brand-300">Total</p>
              <p className="font-displayMerriweather text-3xl font-semibold text-ink-primary">
                {clase.precio === 0 ? 'Gratis' : `S/ ${clase.precio.toFixed(2)}`}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="rounded-lg border border-brand-500/25 bg-brand-500/10 p-4">
              <div className="flex items-start gap-3">
                <ShieldCheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand-300" aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium text-brand-200">Pago seguro con Mercado Pago</p>
                  <p className="mt-1 text-xs leading-5 text-ink-secondary">
                    Tus datos de pago se ingresan en Mercado Pago. Nymeria solo recibe la confirmacion oficial del pago.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-surface-border bg-surface-tertiary/55 p-4">
              <p className="text-sm font-medium text-ink-primary">Como se activa tu acceso</p>
              <p className="mt-2 text-xs leading-5 text-ink-muted">
                Al terminar el pago volveras a la plataforma. El acceso se libera cuando Mercado Pago confirma la operacion.
              </p>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="ghost" onClick={onClose} disabled={isPending}>
              Cancelar
            </Button>
            <Button
              type="button"
              loading={isPending}
              onClick={handleMercadoPagoCheckout}
              leftIcon={<CreditCardIcon className="h-4 w-4" aria-hidden="true" />}
            >
              {clase.precio === 0 ? 'Activar clase' : 'Pagar'}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

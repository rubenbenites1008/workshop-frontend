import { useEffect, useMemo, useState } from 'react';
import { CheckIcon, CreditCardIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import { toast } from 'sonner';

import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { useCrearCheckoutMercadoPago, usePlanesMembresia } from '@/hooks/useCompras';
import type { ClaseResumen } from '@/types/clase.types';
import type { MembershipPlan } from '@/types/compra.types';

interface Props {
  clase: ClaseResumen;
  isOpen: boolean;
  onClose: () => void;
}

const PAISES = [
  { codigo: 'PE', nombre: 'Peru', locale: 'es-PE' },
  { codigo: 'MX', nombre: 'Mexico', locale: 'es-MX' },
  { codigo: 'BR', nombre: 'Brasil', locale: 'pt-BR' },
];

export function PurchaseModal({ clase, isOpen, onClose }: Props) {
  const [pais, setPais] = useState('PE');
  const [duracionDias, setDuracionDias] = useState(30);
  const { data: planes = [], isLoading: planesLoading } = usePlanesMembresia(pais);
  const { mutate: crearCheckout, isPending } = useCrearCheckoutMercadoPago();

  useEffect(() => {
    if (planes.length > 0 && !planes.some((plan) => plan.duracionDias === duracionDias)) {
      setDuracionDias(planes[0].duracionDias);
    }
  }, [duracionDias, planes]);

  const planSeleccionado = useMemo(
    () => planes.find((plan) => plan.duracionDias === duracionDias) ?? planes[0],
    [duracionDias, planes]
  );

  const handleMercadoPagoCheckout = () => {
    if (!planSeleccionado) {
      toast.error('Selecciona un pase disponible.');
      return;
    }

     crearCheckout(
      { pais, duracionDias: planSeleccionado.duracionDias },
      {
        onSuccess: (checkout) => {
          if (checkout.accesoOtorgado) {
            toast.success('Tu pase ya esta activo.');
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
    <Modal
      open={isOpen}
      onClose={onClose}
      title="Elige tu pase"
      className="max-h-[92vh] max-w-[min(96vw,1280px)] overflow-y-auto"
    >
      <div className="space-y-7">
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="max-w-3xl text-sm leading-6 text-ink-secondary">
            El pase desbloquea todas las clases del catalogo, incluida {clase.titulo}.
          </p>
          <div className="grid w-full max-w-sm grid-cols-3 rounded-lg border border-surface-border bg-surface-tertiary p-1 sm:w-auto">
            {PAISES.map((item) => (
              <button
                key={item.codigo}
                type="button"
                onClick={() => setPais(item.codigo)}
                className={`h-9 rounded-md px-3 text-sm font-medium transition sm:px-5 ${
                  pais === item.codigo
                    ? 'bg-surface text-ink-primary shadow-sm'
                    : 'text-ink-muted hover:text-ink-secondary'
                }`}
              >
                {item.codigo}
              </button>
            ))}
          </div>
        </div>

         <div className="grid gap-5 md:gap-6 lg:grid-cols-3 lg:items-center">
          {planesLoading && <PlanSkeleton />}
          {!planesLoading && planes.map((plan) => (
            <PlanButton
              key={plan.id}
              plan={plan}
              active={plan.duracionDias === planSeleccionado?.duracionDias}
              onClick={() => setDuracionDias(plan.duracionDias)}
              onPay={handleMercadoPagoCheckout}
              loading={isPending && plan.duracionDias === planSeleccionado?.duracionDias}
            />
          ))}
        </div>

        <div className="flex items-start gap-3 rounded-lg border border-brand-500/25 bg-brand-500/10 p-4">
          <ShieldCheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand-300" aria-hidden="true" />
          <p className="text-xs leading-5 text-ink-secondary">
            Pago seguro con Mercado Pago. El acceso se activa cuando Mercado Pago confirma la operacion y vence automaticamente al terminar su duracion.
          </p>
        </div>
      </div>
    </Modal>
  );
}

function PlanButton({
  plan,
  active,
  onClick,
  onPay,
  loading,
}: {
  plan: MembershipPlan;
  active: boolean;
  onClick: () => void;
  onPay: () => void;
  loading: boolean;
}) {
  const destacado = plan.duracionDias === 30;
  const beneficios = getBeneficios(plan.duracionDias);
  const price = formatPriceParts(plan);

  return (
    <article
      className={`flex min-h-[330px] flex-col rounded-lg border p-5 transition sm:p-6 lg:min-h-[430px] lg:p-7 ${
        destacado
          ? 'border-surface-border bg-surface-secondary text-surface shadow-xl shadow-black/25 lg:scale-[1.03]'
          : 'border-surface-border bg-surface-secondary text-ink-primary'
      } ${active ? 'ring-2 ring-brand-400/60' : ''}`}
    >
      <button type="button" onClick={onClick} className="flex flex-1 flex-col text-left">
        <span className={`text-center font-displayMerriweather text-2xl font-semibold lg:text-3xl ${destacado ? 'text-white' : 'text-ink-primary'}`}>
          {plan.duracionDias} dias
        </span>
        <span className={`mt-4 text-center font-displayMerriweather text-5xl font-bold lg:text-6xl ${destacado ? 'text-white' : 'text-ink-primary'}`}>
          {price.symbol}
          {price.amount}
          <span className={`ml-1 align-baseline text-sm font-medium ${destacado ? 'text-white/80' : 'text-ink-muted'}`}>
            / pase
          </span>
        </span>

        <ul className={`mt-7 space-y-3 text-sm leading-6 lg:mt-8 ${destacado ? 'text-white/85' : 'text-ink-secondary'}`}>
          {beneficios.map((beneficio) => (
            <li key={beneficio} className="flex items-start gap-3">
              <CheckIcon className={`mt-1 h-4 w-4 shrink-0 ${destacado ? 'text-white' : 'text-brand-400'}`} />
              <span>{beneficio}</span>
            </li>
          ))}
        </ul>
      </button>

      <Button
        type="button"
        className={`mt-7 w-full lg:mt-8 ${destacado ? 'bg-brand-500 !text-ink-primary hover:bg-white/90' : ''}`}
        variant={destacado ? 'secondary' : 'primary'}
        loading={loading}
        onClick={() => {
          onClick();
          onPay();
        }}
        leftIcon={<CreditCardIcon className="h-4 w-4" aria-hidden="true" />}
      >
        Elegir pase
      </Button>
    </article>
  );
}

function PlanSkeleton() {
  return (
    <>
      {[15, 30, 60].map((days) => (
        <div key={days} className="h-[330px] animate-pulse rounded-lg border border-surface-border bg-surface-tertiary lg:h-[430px]" />
      ))}
    </>
  );
}

function formatPriceParts(plan: MembershipPlan) {
  const symbol = plan.moneda === 'PEN' ? 'S/' : plan.moneda === 'BRL' ? 'R$' : '$';
  return {
    symbol,
    amount: new Intl.NumberFormat('es-PE', {
      maximumFractionDigits: 0,
    }).format(plan.precio),
  };
}

function getBeneficios(duracionDias: number) {
  if (duracionDias === 15) {
    return [
      'Acceso a todo el catalogo',
      'Ideal para probar la plataforma',
      'Progreso guardado por clase',
      'Reproduccion protegida',
    ];
  }

  if (duracionDias === 30) {
    return [
      'Acceso a todo el catalogo',
      'Mejor opcion para avanzar con calma',
      'Progreso guardado por clase',
      'Nuevas clases incluidas durante el pase',
      'Soporte ante problemas de acceso',
    ];
  }

  return [
    'Acceso a todo el catalogo',
    'Mayor ahorro frente a pases cortos',
    'Progreso guardado por clase',
    'Nuevas clases incluidas durante el pase',
    'Mas tiempo para completar proyectos',
  ];
}

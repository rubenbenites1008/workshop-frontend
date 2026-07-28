import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Button } from '@/components/common/Button';
import { ImageUploader } from '@/components/common/ImageUploader';
import { Input } from '@/components/common/Input';
import { Modal } from '@/components/common/Modal';
import { useRegistrarCompra } from '@/hooks/useCompras';
import type { ClaseResumen } from '@/types/clase.types';
import type { CloudinaryUploadResult } from '@/utils/cloudinary';

const PAYMENT_METHODS = {
  yape: {
    name: 'Yape',
    detail: 'Escanea el QR y sube la captura del pago.',
    value: '/images/qr-yape.png',
    label: 'QR de pago',
  },
  paypal: {
    name: 'PayPal',
    detail: 'Envia el pago al correo y guarda el comprobante.',
    value: 'ruvikd.gaming@gmail.com',
    label: 'Correo PayPal',
  },
  transferencia: {
    name: 'Transferencia',
    detail: 'Transfiere desde tu banco y conserva el numero de operacion.',
    value: '123-456789-0-12',
    label: 'Cuenta BCP',
  },
} as const;

const schema = z.object({
  numeroOperacion: z
    .string()
    .min(1, 'El numero de operacion es obligatorio.')
    .max(100, 'Maximo 100 caracteres.'),
});

type FormValues = z.infer<typeof schema>;
type MetodoPago = keyof typeof PAYMENT_METHODS;

interface Props {
  clase: ClaseResumen;
  isOpen: boolean;
  onClose: () => void;
}

export function PurchaseModal({ clase, isOpen, onClose }: Props) {
  const [metodoPago, setMetodoPago] = useState<MetodoPago>('yape');
  const [comprobanteUrl, setComprobanteUrl] = useState('');
  const [uploadReady, setUploadReady] = useState(false);
  const { mutate: registrar, isPending } = useRegistrarCompra();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const handleUploadSuccess = (result: CloudinaryUploadResult) => {
    setComprobanteUrl(result.secureUrl);
    setUploadReady(true);
    toast.success('Comprobante subido correctamente.');
  };

  const handleClose = () => {
    reset();
    setComprobanteUrl('');
    setUploadReady(false);
    setMetodoPago('yape');
    onClose();
  };

  const onSubmit = (values: FormValues) => {
    if (!uploadReady || !comprobanteUrl) {
      toast.error('Sube el comprobante antes de enviar la solicitud.');
      return;
    }

    registrar(
      {
        claseId: clase.id,
        monto: clase.precio,
        numeroOperacion: values.numeroOperacion,
        comprobanteUrl,
      },
      {
        onSuccess: () => {
          toast.success('Compra registrada. Revisaremos tu comprobante pronto.');
          handleClose();
        },
        onError: (error: unknown) => {
          toast.error(error instanceof Error ? error.message : 'Error al registrar la compra.');
        },
      }
    );
  };

  const selectedMethod = PAYMENT_METHODS[metodoPago];

  return (
    <Modal open={isOpen} onClose={handleClose} title="Realizar Compra" className="max-w-2xl max-h-[90vh] overflow-y-auto">
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-4">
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
                <p className="text-xs text-brand-300">Monto a pagar</p>
                <p className="font-displayMerriweather text-3xl font-semibold text-ink-primary">
                  {clase.precio === 0 ? 'Gratis' : `S/ ${clase.precio.toFixed(2)}`}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-brand-500/25 bg-brand-500/10 p-4">
            <p className="text-sm font-medium text-brand-200">Verificacion manual</p>
            <p className="mt-1 text-xs leading-5 text-ink-secondary">
              Revisaremos tu comprobante en maximo de 1 hora y activaremos el acceso cuando el pago sea valido.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <p className="mb-3 text-sm font-medium text-ink-primary">Metodo de pago</p>
            <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1">
              {(Object.keys(PAYMENT_METHODS) as MetodoPago[]).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setMetodoPago(method)}
                  className={[
                    'rounded-lg border p-3 text-left transition',
                    metodoPago === method
                      ? 'border-brand-500/60 bg-brand-500/10'
                      : 'border-surface-border bg-surface-tertiary/50 hover:border-brand-500/40',
                  ].join(' ')}
                >
                  <span className="block text-sm font-medium text-ink-primary">{PAYMENT_METHODS[method].name}</span>
                  <span className="mt-1 block text-xs leading-5 text-ink-muted">{PAYMENT_METHODS[method].detail}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-surface-border bg-surface-tertiary/55 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-brand-300">{selectedMethod.label}</p>
                <p className="mt-1 break-all font-mono text-sm text-ink-primary">Yape QR de pago</p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  const link = document.createElement('a');
                  link.href = PAYMENT_METHODS.yape.value; // la ruta de la imagen
                  link.download = 'qr-yape.png'; // nombre del archivo al descargar
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  toast.success('QR descargado.');
                }}
              >
                Descargar
              </Button>
            </div>

            {metodoPago === 'yape' && (
              <img
                src={PAYMENT_METHODS.yape.value}
                alt="QR Yape"
                className="mx-auto mt-4 h-40 w-40 rounded border border-surface-border bg-white object-contain p-2"
              />
            )}
          </div>

          <Input
            label="Numero de operacion"
            placeholder="Ej: 0012345678"
            error={errors.numeroOperacion?.message}
            {...register('numeroOperacion')}
          />

          <ImageUploader
            label="Comprobante de pago"
            hint="Sube una captura clara del pago. JPG, PNG o PDF."
            onUploadSuccess={handleUploadSuccess}
            onUploadError={(message) => toast.error(message)}
            disabled={isPending}
          />

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="ghost" onClick={handleClose} disabled={isPending}>
              Cancelar
            </Button>
            <Button type="submit" loading={isPending} disabled={!uploadReady || isPending}>
              Enviar comprobante
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

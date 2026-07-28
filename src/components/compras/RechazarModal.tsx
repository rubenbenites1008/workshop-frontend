import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { Textarea } from '@/components/common/Textarea';
import { useRechazarCompra } from '@/hooks/useCompras';

const schema = z.object({
  motivo: z.string().min(10, 'Explica el motivo (mínimo 10 caracteres).').max(300),
});
type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  compraId: string;
  claseTitulo: string;
  onClose: () => void;
}

export function RechazarModal({ open, compraId, claseTitulo, onClose }: Props) {
  const { mutate: rechazar, isPending } = useRechazarCompra();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const handleClose = () => { reset(); onClose(); };

  const onSubmit = ({ motivo }: FormValues) => {
    rechazar({ id: compraId, motivo }, { onSuccess: handleClose });
  };

  return (
    <Modal open={open} onClose={handleClose} title="Rechazar compra">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <p className="text-sm text-ink-secondary">
          Estás rechazando el pago de{' '}
          <span className="font-medium text-ink-primary">{claseTitulo}</span>.
          El estudiante será notificado.
        </p>
        <Textarea
          label="Motivo del rechazo"
          placeholder="Ej: El comprobante no es legible, el monto no corresponde..."
          error={errors.motivo?.message}
          {...register('motivo')}
        />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={handleClose} disabled={isPending}>
            Cancelar
          </Button>
          <Button type="submit" variant="danger" size="sm" loading={isPending}>
            Rechazar compra
          </Button>
        </div>
      </form>
    </Modal>
  );
}

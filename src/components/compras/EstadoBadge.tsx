import type { EstadoCompra } from '@/types/compra.types';
import { ESTADO_COMPRA_COLOR, ESTADO_COMPRA_LABEL } from '@/constants';

interface Props {
  estado: EstadoCompra;
}

export function EstadoBadge({ estado }: Props) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        ESTADO_COMPRA_COLOR[estado] ?? 'text-ink-muted bg-surface-tertiary border-surface-border',
      ].join(' ')}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {ESTADO_COMPRA_LABEL[estado] ?? estado}
    </span>
  );
}

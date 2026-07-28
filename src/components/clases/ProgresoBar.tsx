interface Props {
  porcentaje: number;
  completado?: boolean;
  mostrarTexto?: boolean;
  size?: 'sm' | 'md';
}

export function ProgresoBar({ porcentaje, completado = false, mostrarTexto = true, size = 'md' }: Props) {
  const pct = Math.min(100, Math.max(0, Math.round(porcentaje)));
  const barH = size === 'sm' ? 'h-1' : 'h-1.5';

  return (
    <div className="flex flex-col gap-1">
      {mostrarTexto && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-ink-muted">
            {completado ? 'Completado' : 'Progreso'}
          </span>
          <span className={`text-xs font-medium ${completado ? 'text-brand-400' : 'text-ink-secondary'}`}>
            {pct}%
          </span>
        </div>
      )}
      <div className={`w-full overflow-hidden rounded-full bg-surface-border ${barH}`}>
        <div
          className={`${barH} rounded-full transition-all duration-500 ${
            completado ? 'bg-brand-400' : 'bg-brand-500'
          }`}
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
    </div>
  );
}

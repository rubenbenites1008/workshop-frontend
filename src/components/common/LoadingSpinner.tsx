interface Props {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = {
  sm: 'h-4 w-4 border-2',
  md: 'h-8 w-8 border-2',
  lg: 'h-14 w-14 border-[3px]',
};

export function LoadingSpinner({ size = 'md', className = '' }: Props) {
  return (
    <span
      role="status"
      aria-label="Cargando"
      className={[
        'inline-block rounded-full',
        'border-ink-disabled border-t-brand-400',
        'animate-spin',
        sizeMap[size],
        className,
      ].join(' ')}
    />
  );
}

/** Pantalla de carga centrada en toda la pantalla */
export function FullPageSpinner() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-surface">
      <LoadingSpinner size="lg" />
    </div>
  );
}

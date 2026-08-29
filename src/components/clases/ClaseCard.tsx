import { Link } from 'react-router-dom';
import type { ClaseResumen } from '@/types/clase.types';
import { getTagStyle } from '@/utils/tagStyles';

interface Props {
  clase: ClaseResumen;
}

export function ClaseCard({ clase }: Props) {
  const hasRating = clase.ratingPromedio > 0;
  const hasStudents = clase.totalEstudiantes > 0;
  const etiquetas = clase.etiquetas ?? [];

  return (
    <Link
      to={`/clases/${clase.id}`}
      className="group flex min-h-full flex-col overflow-hidden rounded-lg border border-surface-border bg-surface-secondary transition duration-200 hover:-translate-y-0.5 hover:border-brand-500/50"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-surface-tertiary">
        {clase.thumbnailUrl ? (
          <img
            src={clase.thumbnailUrl}
            alt={clase.titulo}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-end p-5">
            <p className="font-display text-3xl text-ink-disabled">Nymeria</p>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 to-transparent" />
        <div className="absolute bottom-3 left-3 rounded-full border border-white/15 bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
          Pase temporal
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="mb-2 text-xs uppercase tracking-[0.16em] text-brand-300">Clase online</p>
        <h3 className="font-display text-xl font-medium leading-tight text-ink-primary transition group-hover:text-brand-200">
          {clase.titulo}
        </h3>
        <p className="mt-3 line-clamp-2 flex-1 text-sm leading-6 text-ink-secondary">
          {clase.descripcionCorta}
        </p>

        {etiquetas.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {etiquetas.slice(0, 4).map((etiqueta) => (
              <span
                key={etiqueta}
                className="rounded-full border px-2.5 py-1 text-xs font-medium"
                style={getTagStyle(etiqueta)}
              >
                {etiqueta}
              </span>
            ))}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-surface-border pt-4 text-xs text-ink-muted">
          {hasRating && (
            <span className="flex items-center gap-1 text-ink-secondary">
              <StarIcon />
              {clase.ratingPromedio.toFixed(1)}
              <span className="text-ink-muted">({clase.totalValoraciones})</span>
            </span>
          )}
          {hasStudents && (
            <span>{clase.totalEstudiantes} estudiante{clase.totalEstudiantes !== 1 ? 's' : ''}</span>
          )}
          {!hasRating && !hasStudents && <span>Nuevo lanzamiento</span>}
        </div>
      </div>
    </Link>
  );
}

export function ClaseCardSkeleton() {
  return (
    <div className="flex min-h-full animate-pulse flex-col overflow-hidden rounded-lg border border-surface-border bg-surface-secondary">
      <div className="aspect-[16/10] w-full bg-surface-tertiary" />
      <div className="flex flex-col gap-3 p-4">
        <div className="h-3 w-24 rounded bg-surface-tertiary" />
        <div className="h-6 w-3/4 rounded bg-surface-tertiary" />
        <div className="h-3 w-full rounded bg-surface-tertiary" />
        <div className="h-3 w-2/3 rounded bg-surface-tertiary" />
        <div className="mt-2 h-3 w-1/2 rounded bg-surface-tertiary" />
      </div>
    </div>
  );
}

function StarIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" className="text-brand-400" aria-hidden="true">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  );
}

import { Link } from 'react-router-dom';
import type { Leccion } from '@/types/clase.types';
import { getLeccionId, sortLecciones } from '@/utils/lecciones';

interface Props {
  claseId: string;
  lecciones: Leccion[];
  leccionActivaId?: string;
  leccionesCompletadas?: Set<string>;
  accesoDesbloqueado?: boolean;
}

export function LeccionList({
  claseId,
  lecciones,
  leccionActivaId,
  leccionesCompletadas = new Set(),
  accesoDesbloqueado = false,
}: Props) {
  const sorted = sortLecciones(lecciones);

  return (
    <div className="flex flex-col divide-y divide-surface-border overflow-hidden rounded-lg border border-surface-border">
      {sorted.map((leccion, idx) => {
        const leccionId = getLeccionId(leccion);
        const isActive    = leccionId === leccionActivaId;
        const isCompleted = leccionId ? leccionesCompletadas.has(leccionId) : false;
        const canPlay     = accesoDesbloqueado;

        const content = (
          <div
            className={[
              'flex items-center gap-3 px-4 py-3 transition-colors',
              isActive
                ? 'bg-brand-500/10'
                : 'bg-surface-secondary hover:bg-surface-tertiary',
              !canPlay ? 'cursor-default opacity-60' : 'cursor-pointer',
            ].join(' ')}
          >
            {/* Número / estado */}
            <div className={[
              'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-medium',
              isCompleted
                ? 'bg-brand-500 text-white'
                : isActive
                ? 'border border-brand-500 text-brand-400'
                : 'border border-surface-border text-ink-disabled',
            ].join(' ')}>
              {isCompleted ? <CheckIcon /> : <span>{idx + 1}</span>}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium leading-tight truncate ${isActive ? 'text-brand-300' : 'text-ink-primary'}`}>
                {leccion.titulo}
              </p>
              {leccion.duracionFormateada && (
                <p className="mt-0.5 text-xs text-ink-muted">{leccion.duracionFormateada}</p>
              )}
            </div>

            {/* Lock / play */}
            <div className="shrink-0 text-ink-disabled">
              {!canPlay ? (
                <LockIcon />
              ) : isActive ? (
                <PlayingIcon />
              ) : (
                <PlayIcon />
              )}
            </div>
          </div>
        );

        return canPlay && leccionId ? (
          <Link key={leccionId} to={`/clases/${claseId}/leccion/${leccionId}`}>
            {content}
          </Link>
        ) : (
          <div key={leccionId ?? `${leccion.orden}-${idx}`}>{content}</div>
        );
      })}
    </div>
  );
}

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
function LockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}
function PlayIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="opacity-40">
      <polygon points="5 3 19 12 5 21 5 3" />
    </svg>
  );
}
function PlayingIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="text-brand-400 animate-pulse">
      <polygon points="5 3 19 12 5 21 5 3" />
    </svg>
  );
}

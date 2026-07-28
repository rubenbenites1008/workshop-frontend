// src/components/clases/ValoracionesSection.tsx
import { useState } from 'react';
import { useValoraciones, useCrearValoracion } from '@/hooks/useValoraciones';
import type { Valoracion } from '@/types/review.types';

interface Props {
  claseId: string;
  tieneAcceso: boolean;       // solo usuarios con acceso verificado pueden valorar
  yaValoro?: boolean;         // si ya dejó una valoración no puede repetir
}

/**
 * Sección completa de valoraciones para ClaseDetallePage.
 * Incluye:
 *  - Lista de valoraciones existentes (pública)
 *  - Formulario para crear valoración (solo con acceso)
 *  - Selector de estrellas interactivo
 */
export function ValoracionesSection({ claseId, tieneAcceso, yaValoro = false }: Props) {
  const { data: valoraciones = [], isLoading } = useValoraciones(claseId);

  return (
    <div className="mt-8 border-t border-surface-border pt-8">
      <h2 className="mb-6 font-display text-xl font-medium text-ink-primary">
        Valoraciones
        {valoraciones.length > 0 && (
          <span className="ml-2 text-sm font-normal text-ink-muted">
            ({valoraciones.length})
          </span>
        )}
      </h2>

      {/* Formulario — solo si tiene acceso y no valoró aún */}
      {tieneAcceso && !yaValoro && (
        <FormularioValoracion claseId={claseId} />
      )}

      {/* Mensaje si ya valoró */}
      {tieneAcceso && yaValoro && (
        <div className="mb-6 rounded-lg border border-brand-500/20 bg-brand-500/5 px-4 py-3">
          <p className="text-sm text-brand-400">✓ Ya dejaste tu valoración para esta clase.</p>
        </div>
      )}

      {/* Lista */}
      {isLoading ? (
        <ListaSkeleton />
      ) : valoraciones.length === 0 ? (
        <p className="py-8 text-center text-sm text-ink-muted">
          Aún no hay valoraciones. ¡Sé el primero en opinar!
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {valoraciones.map((v) => (
            <ValoracionCard key={v.id} valoracion={v} />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Formulario de nueva valoración ────────────────────────────────────────────

function FormularioValoracion({ claseId }: { claseId: string }) {
  const [puntuacion, setPuntuacion] = useState(0);
  const [hover, setHover]           = useState(0);
  const [comentario, setComentario] = useState('');
  const [enviado, setEnviado]       = useState(false);

  const { mutate: crear, isPending } = useCrearValoracion(claseId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (puntuacion === 0) return;

    crear(
      { claseId, puntuacion, comentario: comentario.trim() },
      {
        onSuccess: () => setEnviado(true),
      }
    );
  };

  if (enviado) return null; // La lista se actualiza sola vía React Query

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-8 rounded-xl border border-surface-border bg-surface-secondary p-5"
    >
      <p className="mb-4 text-sm font-medium text-ink-primary">
        ¿Qué te pareció esta clase?
      </p>

      {/* Selector de estrellas */}
      <div className="mb-4 flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setPuntuacion(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
            className="text-2xl transition-transform hover:scale-110 focus:outline-none"
            aria-label={`${star} estrellas`}
          >
            <span className={
              star <= (hover || puntuacion)
                ? 'text-amber-400'
                : 'text-surface-border'
            }>
              ★
            </span>
          </button>
        ))}
        {puntuacion > 0 && (
          <span className="ml-2 text-xs text-ink-muted">
            {LABELS_PUNTUACION[puntuacion]}
          </span>
        )}
      </div>

      {/* Comentario */}
      <textarea
        value={comentario}
        onChange={(e) => setComentario(e.target.value)}
        placeholder="Comparte tu experiencia con esta clase (opcional)..."
        rows={3}
        maxLength={500}
        className="w-full resize-none rounded-lg border border-surface-border bg-surface-tertiary
                   px-3 py-2 text-sm text-ink-primary placeholder:text-ink-disabled
                   focus:border-brand-500 focus:outline-none transition-colors"
      />
      <div className="mt-1 flex justify-between">
        <span className="text-xs text-ink-disabled">{comentario.length}/500</span>
      </div>

      <button
        type="submit"
        disabled={puntuacion === 0 || isPending}
        className={[
          'mt-3 rounded-lg px-5 py-2 text-sm font-medium transition-all',
          puntuacion === 0 || isPending
            ? 'cursor-not-allowed bg-surface-tertiary text-ink-disabled'
            : 'bg-brand-500 text-white hover:bg-brand-600 active:scale-95',
        ].join(' ')}
      >
        {isPending ? (
          <span className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2
                             border-white border-t-transparent" />
            Enviando...
          </span>
        ) : (
          'Enviar valoración'
        )}
      </button>
    </form>
  );
}

// ── Card de valoración individual ─────────────────────────────────────────────

function ValoracionCard({ valoracion }: { valoracion: Valoracion }) {
  const fecha = new Date(valoracion.creadoEn).toLocaleDateString('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="rounded-xl border border-surface-border bg-surface-secondary p-4">
      <div className="flex items-start justify-between gap-3">
        {/* Avatar inicial */}
        <div className="flex h-9 w-9 shrink-0 items-center justify-center
                        rounded-full bg-brand-500/20 text-sm font-semibold text-brand-400">
          {/* Usamos la inicial del usuarioId como avatar genérico */}
          U
        </div>

        <div className="flex-1 min-w-0">
          {/* Estrellas + fecha */}
          <div className="flex items-center gap-2">
            <StarRating puntuacion={valoracion.puntuacion} />
            <span className="text-xs text-ink-disabled">{fecha}</span>
          </div>

          {/* Comentario */}
          {valoracion.comentario && (
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              {valoracion.comentario}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Componente de estrellas estáticas ─────────────────────────────────────────

function StarRating({ puntuacion }: { puntuacion: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`text-sm ${star <= puntuacion ? 'text-amber-400' : 'text-surface-border'}`}
        >
          ★
        </span>
      ))}
    </div>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function ListaSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      {[1, 2].map((i) => (
        <div
          key={i}
          className="animate-pulse rounded-xl border border-surface-border
                     bg-surface-secondary p-4"
        >
          <div className="flex gap-3">
            <div className="h-9 w-9 rounded-full bg-surface-tertiary" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-24 rounded bg-surface-tertiary" />
              <div className="h-3 w-full rounded bg-surface-tertiary" />
              <div className="h-3 w-3/4 rounded bg-surface-tertiary" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Constantes ────────────────────────────────────────────────────────────────

const LABELS_PUNTUACION: Record<number, string> = {
  1: 'Muy mala',
  2: 'Regular',
  3: 'Buena',
  4: 'Muy buena',
  5: 'Excelente',
};
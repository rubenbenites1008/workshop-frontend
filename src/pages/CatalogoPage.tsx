import { useDeferredValue, useState } from 'react';

import { ClaseCard, ClaseCardSkeleton } from '@/components/clases/ClaseCard';
import { useClases } from '@/hooks/useClases';
import { extractErrorMessage } from '@/utils/apiHelper';

export default function CatalogoPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const deferredSearchTerm = useDeferredValue(searchTerm);
  const { data: clases, isLoading, isError, error, refetch } = useClases(deferredSearchTerm);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-4xl font-semibold text-white">Catalogo</h1>
          <p className="mt-2 text-ink-secondary">
            Explora clases por temas y tecnicas.
          </p>
        </div>

        <label className="block w-full lg:max-w-md">
          <span className="mb-2 block text-xs font-medium uppercase text-ink-secondary">Buscar etiqueta</span>
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Ej. flores, porcelana, principiantes"
            className="h-12 w-full rounded-lg border border-surface-border bg-surface-secondary px-4 text-sm text-ink-primary outline-none transition placeholder:text-ink-muted focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/20"
          />
        </label>
      </div>

      {isLoading && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <ClaseCardSkeleton key={i} />
          ))}
        </div>
      )}

      {isError && (
        <div className="flex flex-col items-center gap-4 rounded-lg border border-surface-border bg-surface-secondary py-16 text-center">
          <p className="text-ink-secondary">No se pudo cargar el catalogo.</p>
          <p className="text-xs text-ink-muted">{extractErrorMessage(error)}</p>
          <button
            onClick={() => void refetch()}
            className="mt-2 rounded border border-surface-border px-4 py-2 text-sm text-ink-secondary transition hover:border-brand-500/50 hover:text-brand-400"
          >
            Reintentar
          </button>
        </div>
      )}

      {!isLoading && !isError && clases?.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-20 text-center">
          <p className="font-display text-2xl text-ink-primary">Sin clases disponibles</p>
          <p className="text-sm text-ink-muted">
            {deferredSearchTerm.trim()
              ? 'No encontramos clases con esa etiqueta.'
              : 'Vuelve pronto, estamos preparando nuevas clases.'}
          </p>
        </div>
      )}

      {!isLoading && !isError && clases && clases.length > 0 && (
        <>
          <p className="mb-4 text-xs text-ink-muted">
            {clases.length} clase{clases.length !== 1 ? 's' : ''}
          </p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {clases.map((clase) => (
              <ClaseCard key={clase.id} clase={clase} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

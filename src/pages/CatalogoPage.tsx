import { useDeferredValue, useState } from 'react';

import { ClaseCard, ClaseCardSkeleton } from '@/components/clases/ClaseCard';
import { useClases } from '@/hooks/useClases';
import type { ClaseResumen } from '@/types/clase.types';
import { extractErrorMessage } from '@/utils/apiHelper';
import { getTagStyle } from '@/utils/tagStyles';

export default function CatalogoPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const deferredSearchTerm = useDeferredValue(searchTerm);
  const normalizedSearch = deferredSearchTerm.trim();
  const effectiveSearch = normalizedSearch.length >= 2 ? normalizedSearch : '';
  const { data: clases, isLoading, isError, error, refetch } = useClases(effectiveSearch);
  const suggestions = buildSuggestions(clases ?? [], normalizedSearch);
  const showSuggestions = normalizedSearch.length >= 2 && suggestions.length > 0;

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-4xl font-semibold text-white">Catalogo</h1>
          <p className="mt-2 text-ink-secondary">
            Explora clases por temas y tecnicas.
          </p>
        </div>

        <label className="relative block w-full lg:max-w-md">
          <span className="mb-2 block text-xs font-medium text-ink-secondary">Buscar por titulo o etiqueta</span>
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Ej. tejido, flores, principiantes"
            className="h-12 w-full rounded-lg border border-brand-500 bg-surface-secondary px-4 text-sm text-ink-primary outline-none transition placeholder:text-ink-muted focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/20"
          />
          {showSuggestions && (
            <div className="absolute right-0 top-full z-20 mt-2 w-full overflow-hidden rounded-lg border border-surface-border bg-surface-secondary shadow-xl shadow-black/20">
              {suggestions.map((suggestion) => (
                <button
                  key={`${suggestion.type}-${suggestion.value}`}
                  type="button"
                  onClick={() => setSearchTerm(suggestion.value)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm transition hover:bg-surface-tertiary"
                >
                  <span className="min-w-0 truncate text-ink-primary">{suggestion.value}</span>
                  {suggestion.type === 'etiqueta' ? (
                    <span
                      className="shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium"
                      style={getTagStyle(suggestion.value)}
                    >
                      etiqueta
                    </span>
                  ) : (
                    <span className="shrink-0 rounded-full border border-surface-border bg-surface-tertiary px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                      titulo
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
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
              ? 'No encontramos clases con ese titulo o etiqueta.'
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

type SearchSuggestion = {
  type: 'titulo' | 'etiqueta';
  value: string;
};

function buildSuggestions(clases: ClaseResumen[], search: string): SearchSuggestion[] {
  const term = search.trim().toLowerCase();
  if (term.length < 2) return [];

  const seen = new Set<string>();
  const suggestions: SearchSuggestion[] = [];

  for (const clase of clases) {
    if (clase.titulo.toLowerCase().includes(term)) {
      addSuggestion(suggestions, seen, { type: 'titulo', value: clase.titulo });
    }

    for (const etiqueta of clase.etiquetas ?? []) {
      if (etiqueta.toLowerCase().includes(term)) {
        addSuggestion(suggestions, seen, { type: 'etiqueta', value: etiqueta });
      }
    }

    if (suggestions.length >= 6) break;
  }

  return suggestions;
}

function addSuggestion(suggestions: SearchSuggestion[], seen: Set<string>, suggestion: SearchSuggestion) {
  const key = `${suggestion.type}:${suggestion.value.toLowerCase()}`;
  if (seen.has(key)) return;
  seen.add(key);
  suggestions.push(suggestion);
}

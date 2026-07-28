import { useEffect, useState } from 'react';

import { ClaseCard, ClaseCardSkeleton } from '@/components/clases/ClaseCard';
import { useClases } from '@/hooks/useClases';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import type { NivelClase } from '@/types/auth.types';
import { extractErrorMessage } from '@/utils/apiHelper';

const nivelOptions: Array<{ value: NivelClase; label: string }> = [
  { value: 'BASICO', label: 'Principiante' },
  { value: 'INTERMEDIO', label: 'Intermedio' },
  { value: 'AVANZADO', label: 'Avanzado' },
];

export default function CatalogoPage() {
  const { user } = useCurrentUser();
  const [selectedNivel, setSelectedNivel] = useState<NivelClase>('BASICO');
  const [userChangedNivel, setUserChangedNivel] = useState(false);
  const { data: clases, isLoading, isError, error, refetch } = useClases(selectedNivel);

  useEffect(() => {
    if (!userChangedNivel && user?.nivelRecomendado) {
      setSelectedNivel(user.nivelRecomendado);
    }
  }, [user?.nivelRecomendado, userChangedNivel]);

  function handleNivelChange(nivel: NivelClase) {
    setUserChangedNivel(true);
    setSelectedNivel(nivel);
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-4xl font-semibold text-white">Catalogo</h1>
          <p className="mt-2 text-ink-secondary">
            Explora clases filtradas por tu nivel recomendado.
          </p>
        </div>

        <div className="w-full max-w-md">
          <p className="mb-2 text-xs font-medium uppercase text-ink-secondary">Nivel</p>
          <div className="grid grid-cols-3 rounded-lg border border-surface-border bg-surface-secondary p-1">
            {nivelOptions.map((option) => {
              const active = selectedNivel === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleNivelChange(option.value)}
                  className={[
                    'min-h-10 rounded-md px-2 text-sm font-medium transition',
                    active
                      ? 'bg-brand-500 text-white'
                      : 'text-white hover:bg-white/5 hover:text-ink-primary',
                  ].join(' ')}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {user?.nivelRecomendado && !userChangedNivel && (
        <p className="mb-5 text-sm text-ink-muted">
          Mostrando automaticamente tu recomendacion inicial. Puedes cambiar el nivel cuando quieras.
        </p>
      )}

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
            Vuelve pronto, estamos preparando contenido para este nivel.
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

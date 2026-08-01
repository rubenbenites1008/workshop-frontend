import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { BunnyPlayer } from '@/components/player/BunnyPlayer';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useClaseDetalle } from '@/hooks/useClases';
import { useProgreso, useCompletarLeccion } from '@/hooks/useProgreso';
import { useVideo } from '@/hooks/useVideo';
import { getLeccionId } from '@/utils/lecciones';

export default function PlayerPage() {
  const { claseId, leccionId } = useParams<{ claseId: string; leccionId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const completingLeccionRef = useRef<string | null>(null);
  const safeClaseId = claseId ?? '';
  const safeLeccionId = leccionId ?? '';

  const { data: videoInfo, isLoading: loadingVideo, isError: errorVideo } = useVideo(safeLeccionId);
  const { data: clase, isLoading: loadingClase } = useClaseDetalle(safeClaseId);
  const { data: progreso } = useProgreso(safeClaseId);
  const { mutate: completarLeccion } = useCompletarLeccion(safeClaseId);

  useEffect(() => {
    completingLeccionRef.current = null;
  }, [safeLeccionId]);

  if (!claseId || !leccionId) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-ink-muted">Parámetros de ruta inválidos.</p>
      </div>
    );
  }

  const leccionesClase = clase?.lecciones ?? [];
  const indexActual = leccionesClase.findIndex((l) => getLeccionId(l) === leccionId);
  const leccionActual = leccionesClase[indexActual];
  const siguienteLeccion = leccionesClase[indexActual + 1] ?? null;
  const siguienteLeccionId = siguienteLeccion ? getLeccionId(siguienteLeccion) : undefined;

  const handleVideoEnd = () => {
    if (completingLeccionRef.current === leccionId) return;
    completingLeccionRef.current = leccionId;

    completarLeccion(leccionId, {
      onSuccess: (nuevoProgreso) => {
        if (nuevoProgreso.completado) {
          toast.success('Completaste la clase. ¡Felicitaciones!');
        } else {
          toast.success(`Lección completada — ${nuevoProgreso.porcentaje.toFixed(0)}% del curso`);
        }
        if (siguienteLeccionId) {
          navigate(`/clases/${claseId}/leccion/${siguienteLeccionId}`);
        }
      },
      onError: () => {
        completingLeccionRef.current = null;
      },
    });
  };

  const handleRefreshNeeded = () => {
    queryClient.invalidateQueries({ queryKey: ['video', leccionId] });
  };

  const handleSiguienteLeccion = () => {
    if (siguienteLeccionId) navigate(`/clases/${claseId}/leccion/${siguienteLeccionId}`);
  };

  if (loadingVideo || loadingClase) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (errorVideo) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
        <p className="text-lg font-medium text-ink-primary">No se pudo cargar el video</p>
        <p className="max-w-md text-sm text-ink-muted">
          Verifica que tienes acceso a esta clase o intenta nuevamente.
        </p>
        <button onClick={() => navigate(`/clases/${claseId}`)} className="btn-primary">
          Volver a la clase
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-5 flex items-center gap-1.5 text-xs text-ink-muted">
        <button onClick={() => navigate('/mis-clases')} className="transition-colors hover:text-ink-secondary">
          Mis clases
        </button>
        <span className="text-ink-disabled">/</span>
        <button onClick={() => navigate(`/clases/${claseId}`)} className="max-w-[220px] truncate transition-colors hover:text-ink-secondary">
          {clase?.titulo}
        </button>
        <span className="text-ink-disabled">/</span>
        <span className="max-w-[180px] truncate text-ink-primary">{leccionActual?.titulo}</span>
      </nav>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
        {/* Columna principal */}
        <div className="space-y-5">
          {videoInfo && (
            <div className="overflow-hidden rounded-xl border border-surface-border bg-black shadow-card">
              <BunnyPlayer
                videoUrl={videoInfo.videoUrl}
                expiresAt={videoInfo.expiresAt}
                titulo={videoInfo.titulo}
                onEnd={handleVideoEnd}
                onRefreshNeeded={handleRefreshNeeded}
              />
            </div>
          )}

          <div className="card p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-brand-400">
                  Lección {indexActual + 1} de {leccionesClase.length}
                </p>
                <h1 className="mt-1 font-display text-2xl font-semibold text-ink-primary">
                  {leccionActual?.titulo}
                </h1>
              </div>
              {siguienteLeccionId && (
                <button
                  onClick={handleSiguienteLeccion}
                  className="btn-primary hidden shrink-0 sm:inline-flex"
                >
                  Siguiente
                  <span aria-hidden>→</span>
                </button>
              )}
            </div>

            {leccionActual?.descripcion && (
              <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                {leccionActual.descripcion}
              </p>
            )}

            {siguienteLeccionId && (
              <button onClick={handleSiguienteLeccion} className="btn-primary mt-4 w-full sm:hidden">
                Siguiente: {siguienteLeccion.titulo}
                <span aria-hidden>→</span>
              </button>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          {progreso && (
            <div className="card p-4">
              <div className="mb-2 flex items-baseline justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                  Tu progreso
                </span>
                <span className="font-display text-2xl font-semibold text-ink-primary">
                  {progreso.porcentaje.toFixed(0)}<span className="text-sm text-ink-muted">%</span>
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-surface-tertiary">
                <div
                  className="h-full rounded-full bg-gradient-brand transition-all duration-700 ease-out"
                  style={{ width: `${progreso.porcentaje}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-ink-muted">
                {progreso.leccionesVistas} de {progreso.totalLecciones} lecciones completadas
              </p>
            </div>
          )}

          <div>
            <p className="px-1 pb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Lecciones
            </p>

            <div className="space-y-1.5">
              {leccionesClase.map((leccion, index) => {
                const itemLeccionId = getLeccionId(leccion);
                const esActual = itemLeccionId === leccionId;
                const estaVista = progreso ? index < progreso.leccionesVistas : false;

                return (
                  <button
                    key={itemLeccionId ?? `${leccion.orden}-${index}`}
                    onClick={() => itemLeccionId && navigate(`/clases/${claseId}/leccion/${itemLeccionId}`)}
                    className={[
                      'group flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-all',
                      esActual
                        ? 'border-brand-500/40 bg-brand-500/10'
                        : 'border-surface-border bg-surface-secondary hover:border-surface-border-strong hover:bg-surface-tertiary',
                    ].join(' ')}
                  >
                    <span
                      className={[
                        'flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                        estaVista
                          ? 'bg-success/20 text-success ring-1 ring-success/30'
                          : esActual
                          ? 'bg-gradient-brand text-white shadow-glow'
                          : 'bg-surface-tertiary text-ink-disabled ring-1 ring-surface-border',
                      ].join(' ')}
                    >
                      {estaVista ? (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      ) : (
                        index + 1
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p
                        className={[
                          'truncate text-sm',
                          esActual ? 'font-medium text-ink-primary' : 'text-ink-secondary group-hover:text-ink-primary',
                        ].join(' ')}
                      >
                        {leccion.titulo}
                      </p>
                      {leccion.duracionFormateada && (
                        <p className="text-xs text-ink-disabled">{leccion.duracionFormateada}</p>
                      )}
                    </div>

                    {esActual && (
                      <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-brand-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

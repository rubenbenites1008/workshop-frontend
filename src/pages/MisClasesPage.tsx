import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useQueries } from '@tanstack/react-query';

import { Button } from '@/components/common/Button';
import { GoogleLoginButton } from '@/components/common/GoogleLoginButton';
import { LoadingSpinner, FullPageSpinner } from '@/components/common/LoadingSpinner';
import { EstadoBadge } from '@/components/compras/EstadoBadge';
import { ProgresoBar } from '@/components/clases/ProgresoBar';
import { ROUTES, QUERY_KEYS } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { useMisCompras } from '@/hooks/useCompras';
import { progresoApi } from '@/api/progresoApi';
import type { Compra } from '@/types/compra.types';
import type { ProgresoDetallado } from '@/types/progreso.types';
import { extractErrorMessage } from '@/utils/apiHelper';

export default function MisClasesPage() {
  const { user, isAuthenticated, isHydrated } = useAuth();
  const { data: compras = [], isLoading, isError, error, refetch } = useMisCompras(isAuthenticated);

  const clasesVerificadas = compras.filter((compra) => compra.accesoOtorgado && compra.claseId);
  const membresiaActiva = compras.find((compra) => compra.accesoOtorgado && compra.tipoCompra === 'MEMBRESIA' && !compra.claseId);
  const comprasConEstadoVisible = compras.filter((compra) => !esIntentoCheckoutMembresia(compra));
  const pendientes = comprasConEstadoVisible.filter((compra) => compra.estado === 'PENDIENTE');
  const rechazadas = comprasConEstadoVisible.filter((compra) => compra.estado === 'RECHAZADO');
  const tieneContenidoVisible = clasesVerificadas.length > 0 || pendientes.length > 0 || rechazadas.length > 0;
  // Progreso de cada clase activa, para poder contabilizar cuantas estan realmente completadas.
  // Comparte cache con useProgreso (misma queryKey), asi que no genera peticiones duplicadas.
  const progresoQueries = useQueries({
    queries: clasesVerificadas.map((compra) => ({
      queryKey: QUERY_KEYS.PROGRESO(compra.claseId ?? ''),
      queryFn: () => progresoApi.obtener(compra.claseId ?? ''),
      enabled: isAuthenticated,
      staleTime: 1000 * 60 * 5,
    })),
  });
  const completadas = progresoQueries.filter((query) => query.data?.completado).length;
  const clasesOrdenadas = clasesVerificadas
    .map((compra, index) => ({
      compra,
      progreso: progresoQueries[index]?.data,
    }))
    .sort((a, b) => getProgressTime(b.progreso, b.compra) - getProgressTime(a.progreso, a.compra));
  const featured = clasesOrdenadas[0];

  // Aun hidratando la sesion desde el storage local: evita parpadeo entre estados
  if (!isHydrated) {
    return <FullPageSpinner />;
  }

  // Usuario no registrado: invitacion a registrarse para poder llevar seguimiento de sus clases
  if (!isAuthenticated) {
    return <MisClasesGuestView />;
  }

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[320px] bg-gradient-radial" />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-surface-border bg-surface-secondary shadow-card">
          {/* Portada decorativa de marca, consistente con PerfilPage */}
          <div className="h-24 bg-gradient-brand sm:h-28" />

          <div className="px-6 pb-6 sm:px-8 sm:pb-8">
            <div className="-mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-black">Mi aprendizaje</p>
                <h1 className="mt-2 font-display text-3xl font-semibold text-ink-primary sm:text-4xl">
                  Hola, {user?.nombre ?? 'estudiante'}.
                </h1>
                <p className="mt-2 max-w-xl text-sm leading-6 text-ink-secondary">
                  Continua donde lo dejaste y manten visible tu avance.
                </p>
                {membresiaActiva && (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span
                      className="chip border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
                      title={membresiaActiva.accesoExpiraEn
                        ? `Vigente hasta ${new Date(membresiaActiva.accesoExpiraEn).toLocaleDateString('es-PE')}`
                        : undefined}
                    >
                      Membresia Activa
                    </span>
                  </div>
                )}
              </div>
              <div className="pb-1">
                <Link
                  to={ROUTES.CATALOGO}
                  className="inline-flex h-10 items-center justify-center rounded border border-brand-500 px-4 text-sm font-medium text-ink-secondary transition hover:border-brand-500/50 hover:text-brand-300"
                >
                  Explorar catalogo
                </Link>
              </div>
            </div>
          </div>

          <div className="grid gap-px bg-surface-border sm:grid-cols-3">
            <ProfileStat label="Activas" value={clasesVerificadas.length} />
            <ProfileStat label="Pendientes" value={pendientes.length} />
            <ProfileStat label="Completadas" value={completadas} />
          </div>
        </div>

        {isLoading && (
          <div className="card mt-6 flex justify-center rounded-2xl py-20">
            <LoadingSpinner size="lg" />
          </div>
        )}

        {isError && (
          <div className="card mt-6 rounded-2xl px-6 py-16 text-center">
            <p className="font-display text-2xl text-ink-primary">No se pudieron cargar tus clases</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">{extractErrorMessage(error)}</p>
            <Button className="mt-6" variant="secondary" onClick={() => void refetch()}>
              Reintentar
            </Button>
          </div>
        )}

        {!isLoading && !isError && !tieneContenidoVisible && (
          <div className="card mt-6 rounded-2xl px-6 py-20 text-center">
            <p className="font-display text-3xl text-ink-primary">Tu biblioteca esta lista para empezar</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
              Explora el catalogo y elige una membresia temporal para desbloquear tus clases.
            </p>
            <Link
              to={ROUTES.CATALOGO}
              className="mt-6 inline-flex h-10 items-center justify-center rounded bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              Ver catalogo
            </Link>
          </div>
        )}

        {!isLoading && !isError && tieneContenidoVisible && (
          <div className="mt-6 space-y-6">
            {featured && (
              <div className="overflow-hidden rounded-2xl border border-brand-400/45 bg-gradient-to-br from-brand-500/20 via-surface-secondary to-surface-secondary p-0 shadow-2xl shadow-brand-900/25">
                <ContinueLearning compra={featured.compra} progreso={featured.progreso} />
              </div>
            )}

            {clasesVerificadas.length > 0 && (
              <LearningSection title="Clases activas" description="Listado ordenado por tus ultimas clases vistas.">
                <div className="divide-y divide-surface-border overflow-hidden rounded-xl border border-surface-border bg-surface-tertiary/30">
                  {clasesOrdenadas.map(({ compra, progreso }) => (
                    <LearningListItem
                      key={`${compra.compraId}-${compra.claseId}`}
                      compra={compra}
                      progreso={progreso}
                    />
                  ))}
                </div>
              </LearningSection>
            )}

            {(pendientes.length > 0 || rechazadas.length > 0) && (
              <LearningSection title="Estado de compras" description="Seguimiento de pagos pendientes o rechazados.">
                <div className="grid gap-3 lg:grid-cols-2">
                  {[...pendientes, ...rechazadas].map((compra) => (
                    <PurchaseStatusCard key={compra.compraId} compra={compra} />
                  ))}
                </div>
              </LearningSection>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function MisClasesGuestView() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[380px] bg-gradient-radial" />

      <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6 lg:px-8">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-brand shadow-glow">
          <BookmarkIcon className="h-6 w-6 text-white" />
          
        </span>

        <h1 className="mt-3 font-display text-4xl font-semibold text-ink-primary sm:text-5xl">
          Lleva el seguimiento de tus clases
        </h1>

        <div className="mt-10 flex flex-col items-center gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-300 sm:text-sm">
            Registrate e inicia tus clases
          </p>
          <GoogleLoginButton className="w-full sm:w-72 bg-white !text-black" />
        </div>

        <div className="mt-10 grid w-full gap-3 sm:grid-cols-3">
          <GuestFeature
            icon={<ProgressIcon className="h-5 w-5" />}
            title="Progreso guardado"
            description="Retoma cada clase exactamente donde la dejaste."
          />
          <GuestFeature
            icon={<LibraryIcon className="h-5 w-5" />}
            title="Biblioteca personal"
            description="Todas tus clases adquiridas, siempre disponibles."
          />
          <GuestFeature
            icon={<ClockIcon className="h-5 w-5" />}
            title="Acceso permanente"
            description="Sin vencimientos: aprende a tu propio ritmo."
          />
        </div>

      </div>
    </section>
  );
}

function GuestFeature({ icon, title, description }: { icon: ReactNode; title: string; description: string }) {
  return (
    <div className="card flex flex-col items-center gap-2 rounded-xl p-5 text-center">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500/12 text-brand-300">
        {icon}
      </span>
      <p className="text-sm font-medium text-ink-primary">{title}</p>
      <p className="text-xs leading-5 text-ink-muted">{description}</p>
    </div>
  );
}

function BookmarkIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M6 4h12v16l-6-4-6 4V4z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

function ProgressIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 7v5l3.2 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LibraryIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M5 4.5h4v15H5v-15zM10 6l3.8-1.3 3.4 14.2L13.4 20 10 6zM19 4.5v15h-2.5v-15H19z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

function ClockIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 8v4.5l3 1.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ContinueLearning({ compra, progreso }: { compra: Compra; progreso?: ProgresoDetallado }) {
  const claseId = compra.claseId ?? '';
  const destino = progreso?.ultimaLeccionId
    ? `/clases/${claseId}/leccion/${progreso.ultimaLeccionId}`
    : `/clases/${claseId}`;

  return (
    <div className="relative lg:grid lg:grid-cols-[420px_1fr]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.08),transparent_35%)]" />
      <div className="relative aspect-video bg-surface-tertiary lg:aspect-auto">
        {compra.claseThumbnailUrl ? (
          <img src={compra.claseThumbnailUrl} alt={compra.claseTitulo} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-end p-6">
            <span className="font-display text-3xl text-ink-disabled">Nymeria</span>
          </div>
        )}
      </div>
      <div className="relative flex flex-col justify-center p-6 sm:p-8 lg:p-10">
        <div className="mb-4 w-fit rounded-full border border-brand-300/40 bg-brand-300/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-brand-200">
          Continua aprendiendo
        </div>
        <h2 className="font-display text-4xl font-semibold leading-tight text-ink-primary sm:text-5xl">
          {compra.claseTitulo}
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-ink-secondary">{compra.claseDescripcionCorta}</p>
        <div className="mt-6 max-w-xl">
          {progreso ? (
            <>
              <ProgresoBar porcentaje={progreso.porcentaje} completado={progreso.completado} />
              <p className="mt-3 text-xs text-ink-muted">
                {progreso.leccionesVistas} de {progreso.totalLecciones} lecciones completadas
              </p>
            </>
          ) : (
            <div className="h-2 rounded bg-surface-border" />
          )}
        </div>
        <div className="mt-6">
          <Link
            to={destino}
            className="inline-flex h-10 items-center justify-center rounded bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            {progreso?.leccionesVistas ? 'Continuar clase' : 'Comenzar clase'}
          </Link>
        </div>
      </div>
    </div>
  );
}

function LearningListItem({ compra, progreso }: { compra: Compra; progreso?: ProgresoDetallado }) {
  const claseId = compra.claseId ?? '';
  const destino = progreso?.ultimaLeccionId
    ? `/clases/${claseId}/leccion/${progreso.ultimaLeccionId}`
    : `/clases/${claseId}`;

  return (
    <article className="flex flex-col gap-4 p-4 transition hover:bg-surface-tertiary/60 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 gap-4">
        <div className="h-20 w-28 shrink-0 overflow-hidden rounded bg-surface-tertiary sm:h-24 sm:w-36">
          {compra.claseThumbnailUrl ? (
            <img src={compra.claseThumbnailUrl} alt={compra.claseTitulo} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-end p-3">
              <span className="font-display text-xl text-ink-disabled">Nymeria</span>
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <Link to={`/clases/${claseId}`} className="font-display text-xl font-medium leading-tight text-ink-primary hover:text-brand-200">
            {compra.claseTitulo}
          </Link>
          <p className="mt-2 line-clamp-2 text-sm text-ink-muted">{compra.claseDescripcionCorta}</p>
          <div className="mt-3 max-w-md">
            {progreso ? (
              <ProgresoBar porcentaje={progreso.porcentaje} completado={progreso.completado} size="sm" />
            ) : (
              <div className="h-1.5 rounded-full bg-surface-border" />
            )}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-4 sm:w-56 sm:justify-end">
        <div className="text-left sm:text-right">
        </div>
        <Link to={destino} className="inline-flex h-9 items-center justify-center rounded border border-brand-500/35 px-3 text-sm font-medium text-brand-300 transition hover:bg-brand-500/10 hover:text-brand-200">
          Continuar
        </Link>
      </div>
    </article>
  );
}

function PurchaseStatusCard({ compra }: { compra: Compra }) {
  const monto = formatCompraMoney(compra);
  return (
    <article className="rounded-xl border border-surface-border bg-surface-tertiary/40 p-4">
      <div className="flex items-start gap-4">
        <div className="h-16 w-24 shrink-0 overflow-hidden rounded bg-surface-tertiary">
          {compra.claseThumbnailUrl ? (
            <img src={compra.claseThumbnailUrl} alt={compra.claseTitulo} className="h-full w-full object-cover" />
          ) : null}
        </div>
        <div className="min-w-0 flex-1">
          {compra.claseId ? (
            <Link to={`/clases/${compra.claseId}`} className="block truncate font-medium text-ink-primary hover:text-brand-200">
              {compra.claseTitulo}
            </Link>
          ) : (
            <p className="block truncate font-medium text-ink-primary">{compra.claseTitulo}</p>
          )}
          <p className="mt-1 text-xs text-ink-muted">
            {monto} - {new Date(compra.creadoEn).toLocaleDateString('es-PE')}
          </p>
        </div>
        <EstadoBadge estado={compra.estado} />
      </div>
    </article>
  );
}

function formatCompraMoney(compra: Compra) {
  return new Intl.NumberFormat(localePorPais(compra.pais), {
    style: 'currency',
    currency: compra.moneda ?? 'PEN',
  }).format(compra.monto);
}

function localePorPais(pais?: string | null) {
  if (pais === 'MX') return 'es-MX';
  if (pais === 'BR') return 'pt-BR';
  return 'es-PE';
}

function esIntentoCheckoutMembresia(compra: Compra) {
  return compra.tipoCompra === 'MEMBRESIA'
    && compra.proveedorPago === 'MERCADO_PAGO'
    && compra.estado === 'PENDIENTE';
}

function getProgressTime(progreso: ProgresoDetallado | undefined, compra: Compra) {
  if (progreso?.actualizadoEn) {
    return new Date(progreso.actualizadoEn).getTime();
  }
  return new Date(compra.creadoEn).getTime();
}

function LearningSection({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="card rounded-2xl p-6 sm:p-7">
      <div className="mb-5">
        <h2 className="font-display text-2xl font-medium text-ink-primary sm:text-3xl">{title}</h2>
        <p className="mt-1 text-sm text-ink-muted">{description}</p>
      </div>
      {children}
    </section>
  );
}

function ProfileStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-surface-secondary p-5">
      <p className="font-display text-4xl font-semibold text-ink-primary">{value}</p>
      <p className="mt-1 text-xs uppercase tracking-[0.14em] text-ink-muted">{label}</p>
    </div>
  );
}

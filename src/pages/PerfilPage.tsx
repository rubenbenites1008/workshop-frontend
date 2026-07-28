import { Link } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EstadoBadge } from '@/components/compras/EstadoBadge';
import { ROUTES } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useMisCompras } from '@/hooks/useCompras';
import type { NivelClase, UserRole } from '@/types/auth.types';

const NIVEL_LABEL: Record<NivelClase, string> = {
  BASICO: 'Basico',
  INTERMEDIO: 'Intermedio',
  AVANZADO: 'Avanzado',
};

const NIVEL_COLOR: Record<NivelClase, string> = {
  BASICO: 'text-blueBrand-400 bg-blueBrand-400/10 border-blueBrand-400/25',
  INTERMEDIO: 'text-warning bg-warning/10 border-warning/25',
  AVANZADO: 'text-success bg-success/10 border-success/25',
};

const ROL_LABEL: Record<UserRole, string> = {
  ADMIN: 'Administrador',
  ESTUDIANTE: 'Estudiante',
};

const HISTORIAL_LIMIT = 8;

export default function PerfilPage() {
  const { logout } = useAuth();
  const { user, isLoading } = useCurrentUser();
  const { data: compras = [], isLoading: isLoadingCompras } = useMisCompras();

  const activas = compras.filter((compra) => compra.accesoOtorgado).length;
  const pendientes = compras.filter((compra) => compra.estado === 'PENDIENTE').length;
  const completadas = 0;

  const historial = [...compras].sort(
    (a, b) => new Date(b.creadoEn).getTime() - new Date(a.creadoEn).getTime(),
  );

  if (isLoading) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center">
        <LoadingSpinner size="lg" />
      </section>
    );
  }

  const initial = (user?.nombre ?? '?').trim().charAt(0).toUpperCase();
  const rolLabel = user?.rol ? ROL_LABEL[user.rol] : 'Estudiante';

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[320px] bg-gradient-radial" />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-surface-border bg-surface-secondary shadow-card">
          {/* Portada decorativa de marca */}
          <div className="h-24 bg-gradient-brand sm:h-28" />

          <div className="px-6 pb-6 sm:px-8 sm:pb-8">
            <div className="-mt-12 flex flex-col gap-6 sm:-mt-8 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <Avatar fotoUrl={user?.fotoUrl} initial={initial} />
                <div className="pb-1">
                  <h1 className="font-display text-3xl font-semibold text-ink-primary sm:text-4xl">
                    {user?.nombre ?? 'Estudiante'}
                  </h1>
                  <p className="mt-1 text-sm text-ink-secondary">{user?.email ?? 'Sin email registrado'}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pb-1">
                <Link
                  to={ROUTES.MIS_CLASES}
                  className="inline-flex h-10 items-center justify-center rounded bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
                >
                  Ver mis clases
                </Link>
                <Button variant="secondary" onClick={() => void logout()}>
                  Cerrar sesion
                </Button>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="chip">{rolLabel}</span>
              {user?.nivelRecomendado && (
                <span className={['chip', NIVEL_COLOR[user.nivelRecomendado]].join(' ')}>
                  Nivel {NIVEL_LABEL[user.nivelRecomendado]}
                </span>
              )}
              {!user?.formularioNivelCompletado && (
                <Link
                  to={ROUTES.ONBOARDING_NIVEL}
                  className="chip border-brand-500/30 bg-brand-500/10 text-brand-300 transition hover:border-brand-400 hover:text-brand-200"
                >
                  Completa tu evaluacion de nivel &rarr;
                </Link>
              )}
            </div>
          </div>

          <div className="grid gap-px bg-surface-border sm:grid-cols-3">
            <ProfileStat label="Clases activas" value={activas} />
            <ProfileStat label="Pagos pendientes" value={pendientes} />
            <ProfileStat label="Completadas" value={completadas} />
          </div>
        </div>

        <div className="card mt-6 rounded-2xl p-6 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-medium text-ink-primary sm:text-3xl">
              Historial de compras
            </h2>
            {compras.length > 0 && (
              <span className="chip shrink-0">{compras.length}</span>
            )}
          </div>

          {isLoadingCompras && (
            <div className="flex justify-center py-10">
              <LoadingSpinner />
            </div>
          )}

          {!isLoadingCompras && historial.length === 0 && (
            <div className="mt-4 rounded-xl border border-dashed border-surface-border px-6 py-10 text-center">
              <p className="text-sm text-ink-secondary">Aun no registras compras.</p>
              <Link
                to={ROUTES.CATALOGO}
                className="mt-3 inline-flex h-9 items-center justify-center rounded bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                Explorar catalogo
              </Link>
            </div>
          )}

          {!isLoadingCompras && historial.length > 0 && (
            <>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[680px] border-separate border-spacing-y-2 text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-[0.12em] text-ink-muted">
                      <th className="px-4 py-2 font-medium">Clase</th>
                      <th className="px-4 py-2 font-medium">Fecha</th>
                      <th className="px-4 py-2 font-medium text-right">Monto</th>
                      <th className="px-4 py-2 font-medium">Estado</th>
                      <th className="px-4 py-2 font-medium text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historial.slice(0, HISTORIAL_LIMIT).map((compra) => (
                      <tr key={compra.compraId} className="bg-surface-tertiary/40 transition hover:bg-surface-tertiary/70">
                        <td className="max-w-[240px] truncate rounded-l-xl px-4 py-3.5 font-display text-base text-ink-primary" title={compra.claseTitulo}>
                          {compra.claseTitulo}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-ink-secondary">
                          {new Date(compra.creadoEn).toLocaleDateString('es-PE')}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right text-ink-secondary">
                          S/ {compra.monto.toFixed(2)}
                        </td>
                        <td className="px-4 py-3.5">
                          <EstadoBadge estado={compra.estado} />
                        </td>
                        <td className="rounded-r-xl px-4 py-3.5">
                          <div className="flex justify-end gap-2">
                            <Link
                              to={`/clases/${compra.claseId}`}
                              className="inline-flex h-8 items-center gap-1.5 rounded border border-surface-border px-3 text-xs font-medium text-ink-secondary transition hover:border-brand-500/50 hover:text-brand-300"
                            >
                              <EyeIcon className="h-3.5 w-3.5" />
                              Ver clase
                            </Link>
                            {compra.comprobanteUrl && (
                              <a
                                href={compra.comprobanteUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-8 items-center gap-1.5 rounded border border-surface-border px-3 text-xs font-medium text-ink-secondary transition hover:border-brand-500/50 hover:text-brand-300"
                              >
                                <ReceiptIcon className="h-3.5 w-3.5" />
                                Comprobante
                              </a>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {historial.length > HISTORIAL_LIMIT && (
                <div className="mt-4 text-center">
                  <Link to={ROUTES.MIS_CLASES} className="text-sm font-medium text-brand-300 hover:text-brand-200">
                    Ver historial completo en Mis clases &rarr;
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function Avatar({ fotoUrl, initial }: { fotoUrl?: string | null; initial: string }) {
  return (
    <span className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-surface-secondary bg-gradient-brand shadow-card sm:h-24 sm:w-24">
      {fotoUrl ? (
        <img src={fotoUrl} alt="" className="h-full w-full object-cover" />
      ) : (
        <span className="font-display text-3xl font-semibold text-white sm:text-4xl">{initial}</span>
      )}
    </span>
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

function EyeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2.8" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

function ReceiptIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M6 3.5h12v17l-2.5-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 20.5v-17z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M8.5 8h7M8.5 11.5h7M8.5 15h4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
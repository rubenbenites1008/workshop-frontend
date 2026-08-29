import { Link } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EstadoBadge } from '@/components/compras/EstadoBadge';
import { ROUTES } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useMisCompras } from '@/hooks/useCompras';
import type { UserRole } from '@/types/auth.types';
import type { Compra } from '@/types/compra.types';

const ROL_LABEL: Record<UserRole, string> = {
  ADMIN: 'Administrador',
  ESTUDIANTE: 'Estudiante',
};

const HISTORIAL_LIMIT = 8;

export default function PerfilPage() {
  const { logout } = useAuth();
  const { user, isLoading } = useCurrentUser();
  const { data: compras = [], isLoading: isLoadingCompras } = useMisCompras();

  const activas = compras.filter((compra) => compra.accesoOtorgado && compra.claseId).length;
  const comprasMembresia = compras.filter((compra) =>
    compra.tipoCompra === 'MEMBRESIA' && !compra.claseId && !esIntentoCheckoutMembresia(compra)
  );
  const pendientes = comprasMembresia.filter((compra) => compra.estado === 'PENDIENTE').length;
  const completadas = 0;

  const historial = [...comprasMembresia].sort(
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
            {historial.length > 0 && (
              <span className="chip shrink-0">{historial.length}</span>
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
                      <th className="px-4 py-2 font-medium">Membresia</th>
                      <th className="px-4 py-2 font-medium">Compra</th>
                      <th className="px-4 py-2 font-medium">Expira</th>
                      <th className="px-4 py-2 font-medium text-right">Monto</th>
                      <th className="px-6 py-2 font-medium">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historial.slice(0, HISTORIAL_LIMIT).map((compra) => (
                      <tr key={compra.compraId} className="bg-surface-tertiary/40 transition hover:bg-surface-tertiary/70">
                        <td className="max-w-[240px] rounded-l-xl px-4 py-3.5">
                          <p className="font-display text-base text-ink-primary">
                            Pase de {compra.planDuracionDias ?? '-'} dias
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-ink-secondary">
                          {formatDate(compra.creadoEn)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-ink-secondary">
                          {compra.accesoExpiraEn ? formatDate(compra.accesoExpiraEn) : expirationFallback(compra)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 pr-6 text-right text-ink-secondary">
                          {formatCompraMoney(compra)}
                        </td>
                        <td className="whitespace-nowrap rounded-r-xl px-6 py-3.5">
                          <EstadoBadge estado={compra.estado} />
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

function formatCompraMoney(compra: Compra) {
  return new Intl.NumberFormat(localePorPais(compra.pais), {
    style: 'currency',
    currency: compra.moneda ?? 'PEN',
  }).format(compra.monto);
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('es-PE');
}

function expirationFallback(compra: Compra) {
  if (compra.estado === 'PENDIENTE') return 'Pendiente de confirmacion';
  if (compra.estado === 'RECHAZADO') return 'No aplica';
  return '-';
}

function esIntentoCheckoutMembresia(compra: Compra) {
  return compra.tipoCompra === 'MEMBRESIA'
    && compra.proveedorPago === 'MERCADO_PAGO'
    && compra.estado === 'PENDIENTE';
}

function localePorPais(pais?: string | null) {
  if (pais === 'MX') return 'es-MX';
  if (pais === 'BR') return 'pt-BR';
  return 'es-PE';
}

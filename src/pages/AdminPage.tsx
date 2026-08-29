import { useState, useMemo } from 'react';
import { useAdminCompras, useAprobarCompra } from '@/hooks/useCompras';
import { useAuth } from '@/hooks/useAuth';
import { EstadoBadge } from '@/components/compras/EstadoBadge';
import { RechazarModal } from '@/components/compras/RechazarModal';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { extractErrorMessage } from '@/utils/apiHelper';
import type { Compra, EstadoCompra } from '@/types/compra.types';

type FiltroEstado = EstadoCompra | 'TODAS';

export default function AdminPage() {
  const { user } = useAuth();
  const { data: compras, isLoading, isError, error, refetch } = useAdminCompras();

  const [filtro, setFiltro] = useState<FiltroEstado>('PENDIENTE');
  const [confirmAprobar, setConfirmAprobar] = useState<Compra | null>(null);
  const [rechazarTarget, setRechazarTarget] = useState<Compra | null>(null);

  const { mutate: aprobar, isPending: aprobando } = useAprobarCompra();

  // ── Stats ─────────────────────────────────────────────────────────────────
  const stats = useMemo(() => ({
    total:       compras?.length ?? 0,
    pendientes:  compras?.filter((c) => c.estado === 'PENDIENTE').length ?? 0,
    verificadas: compras?.filter((c) => c.estado === 'VERIFICADO').length ?? 0,
    rechazadas:  compras?.filter((c) => c.estado === 'RECHAZADO').length ?? 0,
    ingresos:    compras
      ?.filter((c) => c.estado === 'VERIFICADO' && (!c.moneda || c.moneda === 'PEN'))
      .reduce((s, c) => s + c.monto, 0) ?? 0,
  }), [compras]);

  // ── Filtrado ──────────────────────────────────────────────────────────────
  const comprasFiltradas = useMemo(() =>
    filtro === 'TODAS'
      ? (compras ?? [])
      : (compras ?? []).filter((c) => c.estado === filtro),
    [compras, filtro]
  );

  const handleAprobar = (compra: Compra) => {
    aprobar(compra.compraId, {
      onSuccess: () => setConfirmAprobar(null),
    });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink-primary">
            Panel de administración
          </h1>
          {user && (
            <p className="mt-1 text-sm text-ink-muted">{user.email}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-xs font-medium text-brand-400">
            ADMIN
          </span>
          <button
            onClick={() => void refetch()}
            className="rounded border border-surface-border px-3 py-1.5 text-xs text-ink-muted transition hover:text-ink-secondary"
          >
            ↻ Actualizar
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Compras totales"  value={stats.total} />
        <StatCard label="Pendientes"       value={stats.pendientes}  accent="amber" />
        <StatCard label="Verificadas"      value={stats.verificadas} accent="emerald" />
        <StatCard label="Ingresos PEN"     value={`S/ ${stats.ingresos.toFixed(2)}`} accent="brand" />
      </div>

      {/* Filtros */}
      <div className="mb-4 flex flex-wrap gap-2">
        {(['PENDIENTE', 'VERIFICADO', 'RECHAZADO', 'TODAS'] as FiltroEstado[]).map((f) => (
          <button
            key={f}
            onClick={() => setFiltro(f)}
            className={[
              'rounded-full border px-3 py-1 text-xs font-medium transition',
              filtro === f
                ? 'border-brand-500/50 bg-brand-500/10 text-brand-400'
                : 'border-surface-border text-ink-muted hover:text-ink-secondary',
            ].join(' ')}
          >
            {f === 'TODAS' ? 'Todas'
              : f === 'PENDIENTE'  ? 'Pendientes'
              : f === 'VERIFICADO' ? 'Verificadas'
              : 'Rechazadas'}
            {f !== 'TODAS' && (
              <span className="ml-1.5 opacity-60">
                {f === 'PENDIENTE'  ? stats.pendientes
                  : f === 'VERIFICADO' ? stats.verificadas
                  : stats.rechazadas}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-surface-border bg-surface-secondary py-16 text-center">
          <p className="text-ink-secondary">No se pudieron cargar las compras.</p>
          <p className="text-xs text-ink-muted">{extractErrorMessage(error)}</p>
          <button
            onClick={() => void refetch()}
            className="mt-2 rounded border border-surface-border px-4 py-2 text-sm text-ink-secondary transition hover:text-brand-400"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* Empty */}
      {!isLoading && !isError && comprasFiltradas.length === 0 && (
        <div className="rounded-lg border border-surface-border bg-surface-secondary py-16 text-center">
          <p className="text-ink-secondary">
            {filtro === 'TODAS'
              ? 'No hay compras registradas.'
              : `No hay compras en estado "${filtro}".`}
          </p>
        </div>
      )}

      {/* Tabla desktop */}
      {!isLoading && !isError && comprasFiltradas.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-surface-border">
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-surface-border bg-surface-secondary">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-ink-muted">Clase</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-ink-muted">Estudiante</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-ink-muted">N° Operación</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-ink-muted">Comprobante</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-ink-muted">Monto</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-ink-muted">Fecha</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-ink-muted">Estado</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-ink-muted">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border bg-surface-secondary/50">
                {comprasFiltradas.map((compra) => (
                  <tr
                    key={compra.compraId}
                    className="hover:bg-surface-tertiary/50 transition-colors"
                  >
                    {/* Clase */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="h-9 w-14 shrink-0 overflow-hidden rounded bg-surface-tertiary">
                          {compra.claseThumbnailUrl ? (
                            <img
                              src={compra.claseThumbnailUrl}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-xs opacity-30">▶</div>
                          )}
                        </div>
                        <span className="max-w-[160px] truncate font-medium text-ink-primary">
                          {compra.claseTitulo}
                        </span>
                      </div>
                    </td>

                    {/* Estudiante — nombre + email */}
                    <td className="px-4 py-3">
                      <p className="font-medium text-ink-primary leading-tight">
                        {compra.usuarioNombre ?? '—'}
                      </p>
                      <p className="text-xs text-ink-muted leading-tight mt-0.5">
                        {compra.usuarioEmail ?? ''}
                      </p>
                    </td>

                    {/* Número de operación */}
                    <td className="px-4 py-3">
                      {compra.numeroOperacion ? (
                        <span className="font-mono text-xs text-ink-secondary bg-surface-tertiary
                                         px-2 py-1 rounded select-all">
                          {compra.numeroOperacion}
                        </span>
                      ) : (
                        <span className="text-xs text-ink-disabled">—</span>
                      )}
                    </td>

                    {/* Comprobante — link a Cloudinary */}
                    <td className="px-4 py-3">
                      {compra.comprobanteUrl ? (
                        <a
                          href={compra.comprobanteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-brand-400
                                     hover:text-brand-300 underline underline-offset-2 transition-colors"
                        >
                          <span>🖼</span> Ver imagen
                        </a>
                      ) : (
                        <span className="text-xs text-ink-disabled">—</span>
                      )}
                    </td>

                    {/* Monto */}
                    <td className="px-4 py-3 font-medium text-ink-primary whitespace-nowrap">
                      {formatCompraMoney(compra)}
                    </td>

                    {/* Fecha */}
                    <td className="px-4 py-3 text-xs text-ink-muted whitespace-nowrap">
                      {new Date(compra.creadoEn).toLocaleDateString('es-PE', {
                        day: '2-digit', month: 'short', year: 'numeric',
                      })}
                    </td>

                    {/* Estado */}
                    <td className="px-4 py-3">
                      <EstadoBadge estado={compra.estado} />
                    </td>

                    {/* Acciones */}
                    <td className="px-4 py-3">
                      <AccionesCell
                        compra={compra}
                        onAprobar={() => setConfirmAprobar(compra)}
                        onRechazar={() => setRechazarTarget(compra)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="flex flex-col divide-y divide-surface-border sm:hidden">
            {comprasFiltradas.map((compra) => (
              <MobileCompraCard
                key={compra.compraId}
                compra={compra}
                onAprobar={() => setConfirmAprobar(compra)}
                onRechazar={() => setRechazarTarget(compra)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Confirm aprobar */}
      <ConfirmDialog
        open={confirmAprobar !== null}
        title="Aprobar compra"
        description={`¿Confirmas que el pago de "${confirmAprobar?.claseTitulo}" es válido? El estudiante recibirá acceso inmediato.`}
        confirmLabel="Sí, aprobar"
        variant="primary"
        loading={aprobando}
        onConfirm={() => confirmAprobar && handleAprobar(confirmAprobar)}
        onCancel={() => setConfirmAprobar(null)}
      />

      {/* Rechazar modal */}
      {rechazarTarget && (
        <RechazarModal
          open={rechazarTarget !== null}
          compraId={rechazarTarget.compraId}
          claseTitulo={rechazarTarget.claseTitulo}
          onClose={() => setRechazarTarget(null)}
        />
      )}
    </section>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function StatCard({
  label, value, accent,
}: {
  label: string;
  value: string | number;
  accent?: 'amber' | 'emerald' | 'brand';
}) {
  const accentMap = {
    amber:   'text-amber-400',
    emerald: 'text-emerald-400',
    brand:   'text-brand-400',
  };
  return (
    <div className="rounded-lg border border-surface-border bg-surface-secondary p-4">
      <p className="text-xs text-ink-muted">{label}</p>
      <p className={`mt-1 font-display text-2xl font-semibold ${accent ? accentMap[accent] : 'text-ink-primary'}`}>
        {value}
      </p>
    </div>
  );
}

function AccionesCell({
  compra, onAprobar, onRechazar,
}: {
  compra: Compra;
  onAprobar: () => void;
  onRechazar: () => void;
}) {
  if (compra.estado !== 'PENDIENTE') {
    return <span className="text-xs text-ink-disabled">—</span>;
  }
  return (
    <div className="flex justify-end gap-1.5">
      <button
        onClick={onAprobar}
        className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1
                   text-xs font-medium text-emerald-400 transition hover:bg-emerald-500/20"
      >
        Aprobar
      </button>
      <button
        onClick={onRechazar}
        className="rounded border border-red-500/30 bg-red-500/10 px-2.5 py-1
                   text-xs font-medium text-red-400 transition hover:bg-red-500/20"
      >
        Rechazar
      </button>
    </div>
  );
}

function MobileCompraCard({
  compra, onAprobar, onRechazar,
}: {
  compra: Compra;
  onAprobar: () => void;
  onRechazar: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 bg-surface-secondary p-4">
      {/* Fila superior: thumbnail + clase + estado */}
      <div className="flex items-start gap-3">
        <div className="h-12 w-16 shrink-0 overflow-hidden rounded bg-surface-tertiary">
          {compra.claseThumbnailUrl ? (
            <img src={compra.claseThumbnailUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-xs opacity-30">▶</div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-ink-primary truncate">{compra.claseTitulo}</p>
          <p className="text-xs text-ink-muted">
            {formatCompraMoney(compra)} · {new Date(compra.creadoEn).toLocaleDateString('es-PE')}
          </p>
        </div>
        <EstadoBadge estado={compra.estado} />
      </div>

      {/* Estudiante */}
      <div className="rounded-lg bg-surface-tertiary px-3 py-2 space-y-0.5">
        <p className="text-xs text-ink-muted">Estudiante</p>
        <p className="text-sm font-medium text-ink-primary">
          {compra.usuarioNombre ?? '—'}
        </p>
        <p className="text-xs text-ink-muted">{compra.usuarioEmail ?? ''}</p>
      </div>

      {/* N° Operación + Comprobante */}
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-lg bg-surface-tertiary px-3 py-2">
          <p className="text-xs text-ink-muted mb-0.5">N° Operación</p>
          {compra.numeroOperacion ? (
            <p className="font-mono text-xs text-ink-secondary break-all select-all">
              {compra.numeroOperacion}
            </p>
          ) : (
            <p className="text-xs text-ink-disabled">—</p>
          )}
        </div>
        <div className="rounded-lg bg-surface-tertiary px-3 py-2">
          <p className="text-xs text-ink-muted mb-0.5">Comprobante</p>
          {compra.comprobanteUrl ? (
            <a
              href={compra.comprobanteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-brand-400 hover:text-brand-300 underline
                         underline-offset-2 transition-colors"
            >
              🖼 Ver imagen
            </a>
          ) : (
            <p className="text-xs text-ink-disabled">—</p>
          )}
        </div>
      </div>

      {/* Botones acción */}
      {compra.estado === 'PENDIENTE' && (
        <div className="flex gap-2">
          <button
            onClick={onAprobar}
            className="flex-1 rounded border border-emerald-500/30 bg-emerald-500/10 py-1.5
                       text-xs font-medium text-emerald-400 transition hover:bg-emerald-500/20"
          >
            ✓ Aprobar
          </button>
          <button
            onClick={onRechazar}
            className="flex-1 rounded border border-red-500/30 bg-red-500/10 py-1.5
                       text-xs font-medium text-red-400 transition hover:bg-red-500/20"
          >
            ✕ Rechazar
          </button>
        </div>
      )}
    </div>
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

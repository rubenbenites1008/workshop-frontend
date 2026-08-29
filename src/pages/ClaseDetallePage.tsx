import { useState, type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { LeccionList } from '@/components/clases/LeccionList';
import { ProgresoBar } from '@/components/clases/ProgresoBar';
import { ValoracionesSection } from '@/components/clases/ValoracionesSection';
import { EstadoBadge } from '@/components/compras/EstadoBadge';
import { PurchaseModal } from '@/components/compras/PurchaseModal';
import { useClaseDetalle } from '@/hooks/useClases';
import { useMisCompras } from '@/hooks/useCompras';
import { useProgreso } from '@/hooks/useProgreso';
import { useValoraciones } from '@/hooks/useValoraciones';
import { useAuthStore } from '@/store/authStore';
import { useProgresoStore } from '@/store/progresoStore';
import type { EstadoCompra } from '@/types/compra.types';
import { extractErrorMessage } from '@/utils/apiHelper';
import { getLeccionId, sortLecciones } from '@/utils/lecciones';
import { buildEmbedUrl } from '@/utils/youtube';

function getYouTubeId(teaserUrl: string): string | null {
  if (!teaserUrl) return null;
  if (/^[\w-]{11}$/.test(teaserUrl)) return teaserUrl;
  return teaserUrl.match(/[?&]v=([\w-]{11})/)?.[1]
    ?? teaserUrl.match(/youtu\.be\/([\w-]{11})/)?.[1]
    ?? teaserUrl.match(/embed\/([\w-]{11})/)?.[1]
    ?? null;
}

function TeaserPlayer({ teaserUrl, titulo }: { teaserUrl: string; titulo: string }) {
  const videoId = getYouTubeId(teaserUrl);
  if (!videoId) return null;

  return (
    <div className="relative aspect-video overflow-hidden rounded-lg border border-surface-border bg-surface-tertiary">
      <iframe
        src={buildEmbedUrl(videoId)}
        title={`Vista previa - ${titulo}`}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="absolute inset-0 h-full w-full border-0"
      />
      <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
        Vista previa
      </span>
    </div>
  );
}

export default function ClaseDetallePage() {
  const { claseId } = useParams<{ claseId: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const [purchaseOpen, setPurchaseOpen] = useState(false);

  const { data: clase, isLoading, isError, error } = useClaseDetalle(claseId ?? '');
  const {
    data: misCompras,
    isLoading: comprasLoading,
    isError: comprasError,
    refetch: refetchCompras,
  } = useMisCompras(isAuthenticated);
  const compraDeEstaClase = misCompras?.find((compra) => compra.claseId === claseId);
  const estadoCompra: EstadoCompra | undefined = compraDeEstaClase?.estado;
  const proveedorPago = compraDeEstaClase?.proveedorPago ?? undefined;
  const tieneAcceso = compraDeEstaClase?.accesoOtorgado === true;
  const { data: progreso } = useProgreso(isAuthenticated && tieneAcceso ? (claseId ?? '') : '');
  const { data: valoraciones = [] } = useValoraciones(claseId ?? '');
  const leccionesCompletadasLocal = useProgresoStore(
    (state) => state.leccionesCompletadas[claseId ?? ''] ?? new Set<string>()
  );

  if (isLoading || (isAuthenticated && comprasLoading)) return <ClaseDetalleSkeleton />;

  if (isError) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-20 text-center">
        <p className="font-display text-3xl text-ink-primary">No se pudo cargar la clase</p>
        <p className="mt-2 text-sm text-ink-muted">{extractErrorMessage(error)}</p>
        <Button className="mt-6" variant="secondary" onClick={() => navigate(-1)}>
          Volver
        </Button>
      </section>
    );
  }

  if (!clase) return null;

  const yaValoro = isAuthenticated && valoraciones.some((valoracion) => valoracion.usuarioId === user?.email);
  const leccionesSorted = sortLecciones(clase.lecciones);
  const primeraLeccion = leccionesSorted[0];
  const primeraLeccionId = primeraLeccion ? getLeccionId(primeraLeccion) : undefined;
  const completadas = new Set([...leccionesCompletadasLocal]);

  return (
    <>
      <section className="relative overflow-hidden border-b border-surface-border">
        {clase.thumbnailUrl && (
          <img src={clase.thumbnailUrl} alt="" className="absolute inset-0 h-full w-full object-cover opacity-15" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/95 to-surface/70" />

        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_420px] lg:px-8 lg:py-16">
          <div className="flex flex-col justify-end">
            <button
              type="button"
              onClick={() => navigate('/catalogo')}
              className="mb-8 w-fit text-sm text-ink-muted transition hover:text-ink-secondary"
            >
              Volver al catalogo
            </button>

            <p className="mb-4 text-xs uppercase tracking-[0.18em] text-brand-300">Clase online</p>
            <h1 className="max-w-4xl font-display text-5xl font-semibold leading-tight text-ink-primary sm:text-6xl">
              {clase.titulo}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-ink-secondary">
              {clase.descripcionCorta}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-ink-muted">
              {clase.ratingPromedio > 0 && (
                <span>
                  <span className="font-medium text-brand-300">{clase.ratingPromedio.toFixed(1)}</span> de {clase.totalValoraciones} valoraciones
                </span>
              )}
              <span>{clase.totalEstudiantes} estudiantes</span>
              <span>{clase.lecciones.length} lecciones</span>
              {estadoCompra && <EstadoBadge estado={estadoCompra} />}
            </div>
          </div>

          <div className="lg:sticky lg:top-24 lg:self-start">
            <CoursePurchasePanel
              isAuthenticated={isAuthenticated}
              tieneAcceso={tieneAcceso}
              comprasError={isAuthenticated && comprasError}
              onReintentarVerificacion={() => void refetchCompras()}
              estadoCompra={estadoCompra}
              proveedorPago={proveedorPago}
              primeraLeccionId={primeraLeccionId}
              ultimaLeccionId={progreso?.ultimaLeccionId ?? undefined}
              leccionesVistas={progreso?.leccionesVistas ?? 0}
              claseId={clase.id}
              onComprar={() => setPurchaseOpen(true)}
              navigate={navigate}
            />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
        <div className="space-y-10">
          {clase.teaserUrl ? (
            <TeaserPlayer teaserUrl={clase.teaserUrl} titulo={clase.titulo} />
          ) : clase.thumbnailUrl ? (
            <div className="aspect-video overflow-hidden rounded-lg border border-surface-border bg-surface-tertiary">
              <img src={clase.thumbnailUrl} alt={clase.titulo} className="h-full w-full object-cover" />
            </div>
          ) : null}

          <Section title="Que vas a lograr">
            <div className="grid gap-3 sm:grid-cols-3">
              <Highlight title="Avance guiado" text="Lecciones ordenadas para continuar sin friccion." />
              <Highlight title="Contenido en video" text="Aprende mirando, pausando y retomando a tu ritmo." />
              <Highlight title="Progreso visible" text="Nymeria guarda tus lecciones completadas." />
            </div>
          </Section>

          {clase.descripcion && (
            <Section title="Sobre esta clase">
              <p className="whitespace-pre-line text-sm leading-7 text-ink-secondary">{clase.descripcion}</p>
            </Section>
          )}

          {isAuthenticated && progreso && (
            <Section title="Tu progreso">
              <div className="rounded-lg border border-surface-border bg-surface-secondary p-5">
                <ProgresoBar porcentaje={progreso.porcentaje} completado={progreso.completado} />
                <p className="mt-3 text-sm text-ink-muted">
                  {progreso.leccionesVistas} de {progreso.totalLecciones} lecciones completadas.
                </p>
              </div>
            </Section>
          )}

          <ValoracionesSection claseId={clase.id} tieneAcceso={tieneAcceso} yaValoro={yaValoro} />
        </div>

        <aside className="space-y-5">
          <div>
            <h2 className="mb-3 font-display text-2xl font-medium text-ink-primary">Contenido del curso</h2>
            <LeccionList
              claseId={clase.id}
              lecciones={clase.lecciones}
              leccionesCompletadas={completadas}
              accesoDesbloqueado={tieneAcceso}
            />
          </div>

          <div className="rounded-lg border border-brand-500 bg-surface-secondary p-5">
            <p className="text-xs uppercase tracking-[0.16em] text-brand-300">Incluye</p>
            <div className="mt-4 space-y-3 text-sm text-ink-secondary">
              <Included text={`${clase.lecciones.length} lecciones en video`} />
              <Included text="Acceso con membresia temporal" />
              <Included text="Seguimiento automatico de progreso" />
              <Included text="Certificado al completar" />
            </div>
          </div>
        </aside>
      </section>

      <PurchaseModal isOpen={purchaseOpen} onClose={() => setPurchaseOpen(false)} clase={clase} />
    </>
  );
}

interface PurchasePanelProps {
  isAuthenticated: boolean;
  tieneAcceso: boolean;
  comprasError: boolean;
  onReintentarVerificacion: () => void;
  estadoCompra: EstadoCompra | undefined;
  proveedorPago: string | undefined;
  primeraLeccionId: string | undefined;
  ultimaLeccionId: string | undefined;
  leccionesVistas: number;
  claseId: string;
  onComprar: () => void;
  navigate: (to: string) => void;
}

function CoursePurchasePanel({
  isAuthenticated,
  tieneAcceso,
  comprasError,
  onReintentarVerificacion,
  estadoCompra,
  proveedorPago,
  primeraLeccionId,
  ultimaLeccionId,
  leccionesVistas,
  claseId,
  onComprar,
  navigate,
}: PurchasePanelProps) {
  const destino = ultimaLeccionId ?? primeraLeccionId;
  const esPagoMercadoPagoPendiente = estadoCompra === 'PENDIENTE' && proveedorPago === 'MERCADO_PAGO';

  return (
    <div className="rounded-lg border border-brand-500 bg-surface-secondary/95 p-5 shadow-xl shadow-black/20 backdrop-blur">
      <p className="text-xs uppercase tracking-[0.16em] text-ink-muted">Acceso por membresia</p>
      <p className="mt-1 font-display text-4xl font-semibold text-ink-primary">
        Desde S/ 15.00
      </p>
      <p className="mt-2 text-sm leading-6 text-ink-secondary">
        Esta clase se desbloquea con una membresia temporal. 
      </p>

      <div className="mt-5">
        {!isAuthenticated ? (
          <Button className="w-full" onClick={() => navigate('/')}>
            Iniciar sesion para acceder
          </Button>
        ) : comprasError ? (
          <Button className="w-full" variant="secondary" onClick={onReintentarVerificacion}>
            No pudimos verificar tu acceso — reintentar
          </Button>
        ) : tieneAcceso ? (
          <Button
            className="w-full"
            disabled={!destino}
            onClick={() => destino && navigate(`/clases/${claseId}/leccion/${destino}`)}
          >
            {leccionesVistas > 0 ? 'Continuar clase' : 'Comenzar clase'}
          </Button>
        ) : esPagoMercadoPagoPendiente ? (
          <Button className="w-full" onClick={onComprar}>
            Continuar pago de membresia
          </Button>
        ) : estadoCompra === 'PENDIENTE' ? (
          <Button className="w-full" disabled>
            Revision en curso
          </Button>
        ) : (
          <Button className="w-full" onClick={onComprar}>
            {estadoCompra === 'RECHAZADO' ? 'Reintentar pago' : 'Ver membresias'}
          </Button>
        )}
      </div>

      {esPagoMercadoPagoPendiente && (
        <p className="mt-3 text-center text-xs leading-5 text-amber-300">
          Aun no recibimos un pago aprobado. Puedes continuar o intentar nuevamente.
        </p>
      )}
      {estadoCompra === 'PENDIENTE' && !esPagoMercadoPagoPendiente && (
        <p className="mt-3 text-center text-xs leading-5 text-amber-300">
          Tu solicitud esta en revision.
        </p>
      )}
      {estadoCompra === 'RECHAZADO' && (
        <p className="mt-3 text-center text-xs leading-5 text-red-300">
          Tu pago fue rechazado. Puedes registrar uno nuevo.
        </p>
      )}

      <div className="mt-5 border-t border-surface-border pt-4 text-xs leading-5 text-ink-primary">
        Tu membresia activa desbloquea todas las clases disponibles.
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 font-display text-3xl font-medium text-ink-primary">{title}</h2>
      {children}
    </section>
  );
}

function Highlight({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-lg border border-surface-border bg-surface-secondary p-5">
      <h3 className="font-medium text-ink-primary">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-ink-muted">{text}</p>
    </div>
  );
}

function Included({ text }: { text: string }) {
  return (
    <div className="flex gap-2">
      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-brand-400" />
      <span>{text}</span>
    </div>
  );
}

function ClaseDetalleSkeleton() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-[1fr_420px]">
        <div className="space-y-4">
          <div className="h-4 w-32 rounded bg-surface-tertiary" />
          <div className="h-14 w-3/4 rounded bg-surface-tertiary" />
          <div className="h-4 w-full rounded bg-surface-tertiary" />
          <div className="h-4 w-2/3 rounded bg-surface-tertiary" />
        </div>
        <div className="h-72 rounded-lg bg-surface-tertiary" />
      </div>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="aspect-video rounded-lg bg-surface-tertiary" />
        <div className="h-80 rounded-lg bg-surface-tertiary" />
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';

import { GoogleLoginButton } from '@/components/common/GoogleLoginButton';
import { FullPageSpinner } from '@/components/common/LoadingSpinner';
import { ClaseCard, ClaseCardSkeleton } from '@/components/clases/ClaseCard';
import { ROUTES } from '@/constants';
import { useClases } from '@/hooks/useClases';
import { useAuthStore } from '@/store/authStore';

const SYSTEM_POINTS = [
  {
    title: 'Un pase desbloquea todo',
    text: 'Compra una membresia temporal de 15, 30 o 60 dias y accede al catalogo completo mientras este vigente.',
  },
  {
    title: 'Progreso por clase',
    text: 'Cada clase guarda tus avances, ultima leccion vista y porcentaje completado para que retomes sin perder ritmo.',
  },
  {
    title: 'Pago seguro',
    text: 'Mercado Pago confirma la operacion y Nymeria activa el acceso automaticamente cuando el pago queda aprobado.',
  },
];

export default function LandingPage() {
  const { isAuthenticated, isHydrated } = useAuthStore();
  const { data: clases = [], isLoading } = useClases();
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (clases.length === 0) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % clases.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [clases]);

  const loMasComprado = useMemo(
    () => [...clases].sort((a, b) => b.totalEstudiantes - a.totalEstudiantes).slice(0, 3),
    [clases]
  );
  const recientes = useMemo(
    () => [...clases].sort((a, b) => getDateTime(b.creadoEn) - getDateTime(a.creadoEn)).slice(0, 3),
    [clases]
  );
  const heroClass = clases[currentIndex];

  if (!isHydrated) return <FullPageSpinner />;

  return (
    <div>
      <section className="relative overflow-hidden border-b border-surface-border">
        {heroClass?.thumbnailUrl && (
          <img
            src={heroClass.thumbnailUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-40"
          />
        )}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(231,76,60,0.25),transparent_32%),linear-gradient(90deg,#e74c3c_0%,rgba(231,76,60,0.85)_48%,rgba(231,76,60,0.65)_100%)]" />

        <div className="relative mx-auto grid min-h-[calc(100vh-6rem)] max-w-7xl items-center gap-10 px-4 pb-12 pt-8 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
          <div className="max-w-2xl">
            <p className="mb-5 inline-flex rounded-full border border-gray-900 bg-gray-900 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-white">
              Formacion online
            </p>

            <h1 className="font-display text-5xl font-bold leading-[0.95] text-white sm:text-6xl lg:text-7xl">
              <span className="block">Compartiendo</span>
              <span className="flex items-center gap-2">Arte para ti</span>
            </h1>
            <p className="mt-6 max-w-xl text-base font-medium leading-7 text-black sm:text-lg">
              CreArte reune clases en video, progreso guiado y acceso por membresias temporales para aprender a tu ritmo.
            </p>

            <div className="mt-9 flex flex-col items-start gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/90 sm:text-sm">
                {isAuthenticated ? 'Continua explorando clases' : 'Registrate e inicia tus clases'}
              </p>
              {isAuthenticated ? (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Link
                    to={ROUTES.CATALOGO}
                    className="inline-flex h-11 items-center justify-center rounded border border-white bg-white px-5 text-sm font-medium text-black transition hover:bg-rose-300"
                  >
                    Ver catalogo
                  </Link>
                  <Link
                    to={ROUTES.MIS_CLASES}
                    className="inline-flex h-11 items-center justify-center rounded border border-white/70 px-5 text-sm font-medium text-white transition hover:bg-white/10"
                  >
                    Mis clases
                  </Link>
                </div>
              ) : (
                <GoogleLoginButton className="w-full rounded border border-white bg-white font-medium !text-black transition hover:bg-rose-300 sm:w-64" />
              )}
            </div>

            <div className="mt-10 grid max-w-xl grid-cols-3 gap-4 border-t border-surface-border pt-6">
              <Metric value={`${clases.length || 1}+`} label="clases" />
              <Metric value="15/30/60" label="dias de pase" />
              <Metric value="MP" label="pago seguro" />
            </div>
          </div>

          <div className="hidden lg:block">
            <div className="rounded-lg border border-surface-border bg-surface-secondary/85 p-3 shadow-2xl shadow-black/30 backdrop-blur">
              <div className="aspect-[4/5] overflow-hidden rounded bg-surface-tertiary">
                {heroClass?.thumbnailUrl ? (
                  <img
                    src={heroClass.thumbnailUrl}
                    alt={heroClass.titulo}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col justify-end p-6">
                    <p className="font-display text-4xl text-ink-primary">CreArte</p>
                  </div>
                )}
              </div>

              <div className="p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-ink-muted">Clase destacada</p>
                <p className="mt-2 font-display text-2xl text-ink-primary">
                  {heroClass?.titulo ?? 'Construye una habilidad con profundidad'}
                </p>
                <p className="mt-2 text-sm text-ink-muted">
                  {heroClass?.descripcionCorta ?? 'Una experiencia de aprendizaje enfocada, visual y progresiva.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <HomeClassSection
        eyebrow="Preferidas por la comunidad"
        title="Lo mas comprado"
        description="Clases que mas estudiantes han desbloqueado con su pase temporal."
        classes={loMasComprado}
        isLoading={isLoading}
      />

      <HomeClassSection
        eyebrow="Novedades"
        title="Añadidos recientemente"
        description="Nuevas clases disponibles dentro del catalogo de membresias."
        classes={recientes}
        isLoading={isLoading}
      />

      <section className="bg-gray-900">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-brand-300">Confianza</p>
            <h2 className="mt-2 font-display text-4xl font-semibold text-ink-primary">
              Diseñado para aprender con membresia
            </h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-ink-secondary">
              El sistema ya no depende de comprar clases una por una: eliges un pase, desbloqueas el catalogo y avanzas con seguimiento.
            </p>
          </div>
          <div className="grid gap-3">
            {SYSTEM_POINTS.map((item) => (
              <div key={item.title} className="rounded-lg border border-surface-border bg-surface-secondary p-5">
                <h3 className="font-medium text-ink-primary">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-ink-secondary">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gray-900 px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl rounded-lg border border-brand-500/25 bg-brand-500/10 px-6 py-10 text-center">
          <h2 className="font-display text-4xl font-semibold text-ink-primary">Tu siguiente habilidad ya puede empezar.</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-ink-secondary">
            Explora el catalogo, elige tu pase temporal y aprende con progreso guardado.
          </p>
          <div className="mt-7 flex justify-center">
            {isAuthenticated ? (
              <Link
                to={ROUTES.CATALOGO}
                className="inline-flex h-11 items-center justify-center rounded bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                Ver catalogo
              </Link>
            ) : (
              <GoogleLoginButton className="w-full bg-white !text-black sm:w-64" />
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function HomeClassSection({
  eyebrow,
  title,
  description,
  classes,
  isLoading,
}: {
  eyebrow: string;
  title: string;
  description: string;
  classes: ReturnType<typeof useClases>['data'];
  isLoading: boolean;
}) {
  const items = classes ?? [];

  return (
    <section className="border-y border-surface-border bg-gray-900">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-brand-300">{eyebrow}</p>
            <h2 className="mt-2 font-display text-4xl font-semibold text-ink-primary">{title}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-secondary">{description}</p>
          </div>
          <Link to={ROUTES.CATALOGO} className="text-sm font-medium text-brand-300 hover:text-brand-200">
            Ver todo el catalogo
          </Link>
        </div>

        {isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((item) => <ClaseCardSkeleton key={item} />)}
          </div>
        ) : items.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((clase) => <ClaseCard key={clase.id} clase={clase} />)}
          </div>
        ) : (
          <p className="rounded-lg border border-surface-border bg-surface-secondary p-6 text-sm text-ink-muted">
            Estamos preparando las primeras clases.
          </p>
        )}
      </div>
    </section>
  );
}

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="font-display text-3xl font-semibold text-black">{value}</p>
      <p className="mt-1 text-xs uppercase tracking-[0.14em] text-white">{label}</p>
    </div>
  );
}

function getDateTime(value?: string) {
  return value ? new Date(value).getTime() : 0;
}

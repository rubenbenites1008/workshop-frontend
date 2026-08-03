import { Link, Navigate } from 'react-router-dom';

import { useEffect, useState } from 'react';
import { GoogleLoginButton } from '@/components/common/GoogleLoginButton';
import { FullPageSpinner } from '@/components/common/LoadingSpinner';
import { ClaseCard, ClaseCardSkeleton } from '@/components/clases/ClaseCard';
import { ROUTES } from '@/constants';
import { useClases } from '@/hooks/useClases';
import { useAuthStore } from '@/store/authStore';


const FAQS = [
  {
    question: 'Como accedo a mis clases?',
    answer: 'Inicias sesion con Google, pagas con Mercado Pago y accedes cuando la operacion se confirma.',
  },
  {
    question: 'Puedo continuar donde me quede?',
    answer: 'Si. CreArte guarda tu progreso y te lleva a la ultima leccion activa.',
  },
  {
    question: 'Las clases tienen acceso permanente?',
    answer: 'Si. Al adquirir una clase, queda disponible en tu biblioteca.',
  },
];

export default function LandingPage() {
  const { isAuthenticated, isHydrated, isAdmin } = useAuthStore();
  const { data: clases = [], isLoading } = useClases();
  const [currentIndex, setCurrentIndex] = useState(0);

    // Rotar cada 3 segundos
  useEffect(() => {
    if (clases.length > 0) {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % clases.length);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [clases]);

  if (!isHydrated) return <FullPageSpinner />;

  if (isAuthenticated) {
    return <Navigate to={isAdmin() ? ROUTES.ADMIN : ROUTES.CATALOGO} replace />;
  }

  const featured = clases.slice(0, 3);
  const heroClass = clases[currentIndex];

  return (
    <div>
      <section className="relative overflow-hidden border-b border-surface-border">
        {heroClass?.thumbnailUrl && (
          <img
            src={heroClass.thumbnailUrl ?? ''}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-40"
          />
        )}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(231,76,60,0.25),transparent_32%),linear-gradient(90deg,#e74c3c_0%,rgba(231,76,60,0.85)_48%,rgba(231,76,60,0.65)_100%)]" />

        <div className="relative mx-auto grid min-h-[calc(100vh-6rem)] max-w-7xl items-center gap-10 px-4 pt-8 pb-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
          <div className="max-w-2xl">
            <p className="mb-5 inline-flex rounded-full border border-gray-900 bg-gray-900 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-white">
              Formación online
            </p>

            <h1 className="font-display text-5xl font-bold leading-[0.95] text-white sm:text-6xl lg:text-7xl">
              <span className="block">Compartiendo</span>
              <span className="flex items-center gap-2">
                Arte para ti
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-black font-medium sm:text-lg">
              CreArte reune clases en videos, progreso guiado y una experiencia cuidada para el desarrollo y el impulso del arte.
            </p>

            <div className="mt-9 flex flex-col items-start gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/90 sm:text-sm">
                Registrate e inicia tus clases
              </p>
              <GoogleLoginButton className="w-full sm:w-64 bg-white !text-black font-medium rounded border border-white hover:bg-rose-300 transition" />
            </div>

            <div className="mt-10 grid max-w-xl grid-cols-3 gap-4 border-t border-surface-border pt-6">
              <Metric value={`${clases.length || 1}+`} label="clases" />
              <Metric value="MP" label="pago seguro" />
              <Metric value="100%" label="online" />
            </div>
          </div>

          <div className="hidden lg:block">
            <div className="rounded-lg border border-surface-border bg-surface-secondary/85 p-3 shadow-2xl shadow-black/30 backdrop-blur">
              <div className="aspect-[4/5] overflow-hidden rounded bg-surface-tertiary">
                {heroClass?.thumbnailUrl ? (
                  <img
                    src={heroClass.thumbnailUrl ?? ''}
                    alt={heroClass.titulo ?? ''}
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

      <section className="border-y border-surface-border bg-gray-900">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-brand-300">Catalogo seleccionado</p>
              <h2 className="mt-2 font-display text-4xl font-semibold text-ink-primary">Empieza por una clase concreta</h2>
            </div>
            <Link to={ROUTES.CATALOGO} className="text-sm font-medium text-brand-300 hover:text-brand-200">
              Ver todo el catalogo
            </Link>
          </div>

          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((item) => <ClaseCardSkeleton key={item} />)}
            </div>
          ) : featured.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((clase) => <ClaseCard key={clase.id} clase={clase} />)}
            </div>
          ) : (
            <p className="rounded-lg border border-surface-border bg-surface-secondary p-6 text-sm text-ink-muted">
              Estamos preparando las primeras clases.
            </p>
          )}
        </div>
      </section>



      <section className="mx-auto grid max-w-9xl gap-20 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-60 bg-gray-900">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-brand-300">Confianza</p>
          <h2 className="mt-2 font-display text-4xl font-semibold text-ink-primary">
            Diseñado para aprender
          </h2>
        </div>
        <div className="grid gap-3">
          {FAQS.map((faq) => (
            <div key={faq.question} className="rounded-lg border border-surface-border bg-surface-secondary p-5">
              <h3 className="font-medium text-ink-primary">{faq.question}</h3>
              <p className="mt-2 text-sm leading-6 text-ink-secondary">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6 lg:px-8 bg-gray-900">
        <div className="mx-auto max-w-5xl rounded-lg border border-brand-500/25 bg-brand-500/10 px-6 py-10 text-center">
          <h2 className="font-display text-4xl font-semibold text-ink-primary">Tu siguiente habilidad ya puede empezar.</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-ink-secondary">
            Ingresa con Google, elige una clase y construye una ruta de aprendizaje.
          </p>
          <div className="mt-7 flex justify-center">
            <GoogleLoginButton className="w-full sm:w-64 bg-white !text-black" />
          </div>
        </div>
      </section>
    </div>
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

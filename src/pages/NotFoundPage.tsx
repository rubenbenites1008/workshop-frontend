import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants';

export default function NotFoundPage() {
  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="font-display text-7xl font-semibold text-brand-500">404</p>
      <h1 className="text-xl text-ink-primary">Página no encontrada</h1>
      <p className="text-sm text-ink-secondary">
        La ruta que buscas no existe o fue movida.
      </p>
      <Link
        to={ROUTES.HOME}
        className="mt-2 rounded bg-brand-500 px-5 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        Volver al inicio
      </Link>
    </section>
  );
}

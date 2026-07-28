import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-24 border-t border-surface-border bg-white">
      <div className="divider-fade absolute inset-x-0 top-0" />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-3">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2">
              <img
                src="/images/crearte.png"   // ruta de tu logo
                alt="CreArte"
                className="h-10 w-auto"     // ajusta tamaño según diseño
              />
            </div>

            <p className="mt-3 max-w-xs text-sm text-black font-medium">
              Aprende con clases de calidad. Una plataforma que avanza a tu ritmo.
            </p>
          </div>

          {/* Navegación */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-black">Plataforma</p>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link to={ROUTES.HOME} className="text-gray-900 transition hover:text-rose-500">Inicio</Link></li>
              <li><Link to={ROUTES.CATALOGO} className="text-gray-900 transition hover:text-rose-500">Catálogo</Link></li>
            </ul>
          </div>

          {/* Soporte */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-black">Legal</p>
            <ul className="mt-4 space-y-2 text-sm">
              <li><span className="text-gray-900">Términos</span></li>
              <li><span className="text-gray-900">Privacidad</span></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-surface-border pt-6 text-xs text-gray-900 sm:flex-row">
          <span>© {year} CreArte. Todos los derechos reservados.</span>
          <span className="flex items-center gap-2">
          </span>
        </div>
      </div>
    </footer>
  );
}

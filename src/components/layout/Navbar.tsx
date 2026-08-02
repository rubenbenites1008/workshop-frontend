import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { ROUTES } from '@/constants';
import { LoginModal } from './LoginModal';
import { NotificationBell } from './NotificationBell';

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const { user: authUser, isAuthenticated, isAdmin, logout } = useAuth();
  const { user: currentUser } = useCurrentUser();
  const user = currentUser ?? authUser;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    'relative transition-colors duration-200 py-1.5',
    'font-bold text-base',

    isActive
      ? 'text-rose-500 after:absolute after:-bottom-px after:left-0 after:right-0 after:h-px after:bg-gradient-brand'
      : 'text-black hover:text-rose-500',
  ].join(' ');


  

  const handleLogout = () => {
    setMenuOpen(false);
    void logout();
  };

  const initial = (user?.nombre ?? '?').trim().charAt(0).toUpperCase();

  return (
<header
  className={[
    'sticky top-0 z-50 transition-all duration-300',
    scrolled
      ? 'border-b border-transparent bg-white backdrop-blur-md' // negro suave
      : 'border-b border-transparent bg-white backdrop-blur-md', // tono cálido
  ].join(' ')}
>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          to={ROUTES.HOME}
          className="flex items-center gap-2"
        >
        <img
          src="/images/crearte.png"
          alt="CreArte"
          className="h-10 w-auto"
        />

        </Link>


        {/* Desktop nav */}
        <nav className="hidden items-center gap-7 md:flex">
          <NavLink to={ROUTES.INICIO} className={navLinkClass}>Inicio</NavLink>
          <NavLink to={ROUTES.CATALOGO} className={navLinkClass}>Catálogo</NavLink>
          <NavLink to={ROUTES.MIS_CLASES} className={navLinkClass}>Mis clases</NavLink>
          {isAdmin && <NavLink to={ROUTES.ADMIN} className={navLinkClass}>Admin</NavLink>}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <NotificationBell />
              <Link
                to={ROUTES.PERFIL}
                className="flex items-center gap-2.5 rounded-full border border-surface-border bg-gray-900 py-1 pl-1 pr-3 transition hover:border-brand-500/50"
              >
                <NavbarAvatar fotoUrl={user?.fotoUrl} initial={initial} />
                <span className="max-w-[140px] truncate text-sm text-white">{user?.nombre}</span>
              </Link>
              <button onClick={handleLogout} className="btn-primary h-9 px-3 py-0 text-sm">
                Salir
              </button>
            </>
          ) : (
            <button onClick={() => setLoginOpen(true)} className="btn-primary h-9 px-4 py-1">
              Iniciar sesión
            </button>
          )}
        </div>

        {/* Mobile actions */}
        <div className="flex items-center gap-2 md:hidden">
          {isAuthenticated && <NotificationBell />}
          <button
            className="flex flex-col gap-1.5 rounded-md p-2 transition hover:bg-white"
            onClick={() => setMenuOpen((p) => !p)}
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          >
            <span className={`block h-0.5 w-5 bg-black transition-all ${menuOpen ? 'translate-y-2 rotate-45' : ''}`} />
            <span className={`block h-0.5 w-5 bg-black transition-all ${menuOpen ? 'opacity-0' : ''}`} />
            <span className={`block h-0.5 w-5 bg-black transition-all ${menuOpen ? '-translate-y-2 -rotate-45' : ''}`} />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <nav className="animate-slide-up border-t border-surface-border bg-gray-900 px-4 py-5 md:hidden">
          <div className="flex flex-col gap-1">
            <NavLink to={ROUTES.INICIO} className="rounded-md px-3 py-2.5 text-sm text-white transition hover:bg-surface-tertiary hover:text-ink-primary" onClick={() => setMenuOpen(false)}>
              Inicio
            </NavLink>
            <NavLink to={ROUTES.CATALOGO} className="rounded-md px-3 py-2.5 text-sm text-white transition hover:bg-surface-tertiary hover:text-ink-primary" onClick={() => setMenuOpen(false)}>
              Catálogo
            </NavLink>
            <NavLink to={ROUTES.MIS_CLASES} className="rounded-md px-3 py-2.5 text-sm text-white transition hover:bg-surface-tertiary hover:text-ink-primary" onClick={() => setMenuOpen(false)}>
              Mis clases
            </NavLink>
            {isAdmin && (
              <NavLink to={ROUTES.ADMIN} className="rounded-md px-3 py-2.5 text-sm text-ink-secondary transition hover:bg-surface-tertiary hover:text-ink-primary" onClick={() => setMenuOpen(false)}>
                Admin
              </NavLink>
            )}
            {isAuthenticated && (
              <NavLink to={ROUTES.PERFIL} className="rounded-md px-3 py-2.5 text-sm text-white transition hover:bg-surface-tertiary hover:text-ink-primary" onClick={() => setMenuOpen(false)}>
                Mi perfil
              </NavLink>
            )}

            <div className="mt-3 border-t border-surface-border pt-4">
              {isAuthenticated ? (
                <button onClick={handleLogout} className="btn-ghost w-full bg-gradient-brand text-black ">
                  Cerrar sesión
                </button>
              ) : (
                <button
                  onClick={() => { setMenuOpen(false); setLoginOpen(true); }}
                  className="w-full rounded text-rose-400 py-2 font-medium hover:bg-gray-900 transition"
                >
                  Iniciar sesión
                </button>
              )}
            </div>
          </div>
        </nav>
      )}

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
    </header>
  );
}

function NavbarAvatar({ fotoUrl, initial }: { fotoUrl?: string | null; initial: string }) {
  const [imageFailed, setImageFailed] = useState(false);
  const imageSrc = imageFailed ? undefined : fotoUrl ?? undefined;

  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-brand text-xs font-semibold text-white">
      {imageSrc ? (
        <img
          src={imageSrc}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        initial
      )}
    </span>
  );
}

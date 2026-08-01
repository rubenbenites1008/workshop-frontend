import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';

import { authApi } from '@/api/authApi';
import { useAuthStore } from '@/store/authStore';
import { FullPageSpinner } from '@/components/common/LoadingSpinner';
import { ROUTES } from '@/constants';
import type { UserRole } from '@/types/auth.types';

/**
 * Google redirige aquí con ?code=... tras el login.
 * Intercambia el code por tokens JWT y redirige según el rol del usuario.
 */
export default function CallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate       = useNavigate();
  const setAuth        = useAuthStore((s) => s.setAuth);
  // Ref para ejecutar el efecto una sola vez (StrictMode doble-monta)
  const called = useRef(false);

  useEffect(() => {
    if (called.current) return;
    called.current = true;

    const code  = searchParams.get('code');
    const error = searchParams.get('error');

    if (error) {
      toast.error('Acceso denegado por Google. Intenta de nuevo.');
      navigate(ROUTES.HOME, { replace: true });
      return;
    }

    if (!code) {
      toast.error('No se recibió el código de autenticación.');
      navigate(ROUTES.HOME, { replace: true });
      return;
    }

    authApi
      .googleLogin(code)
      .then((response) => {
        setAuth(
          response.accessToken,
          response.refreshToken,
          {
            email: response.email,
            nombre: response.nombre,
            fotoUrl: response.fotoUrl ?? null,
            rol: response.rol,
            nivelRecomendado: response.nivelRecomendado,
            formularioNivelCompletado: response.formularioNivelCompletado,
          },
          response.expiresIn
        );

        toast.success(`¡Bienvenido, ${response.nombre}!`);

        // Redirect según rol
        const destination = response.formularioNivelPendiente && response.rol === 'ESTUDIANTE'
          ? ROUTES.ONBOARDING_NIVEL
          : getRedirectByRole(response.rol);
        navigate(destination, { replace: true });
      })
      .catch((err) => {
        const msg =
          err?.response?.data?.message ?? 'Error al iniciar sesión. Intenta de nuevo.';
        toast.error(msg);
        navigate(ROUTES.HOME, { replace: true });
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3">
      <FullPageSpinner />
      <p className="text-sm text-ink-secondary">Verificando sesión…</p>
    </div>
  );
}

function getRedirectByRole(rol: UserRole): string {
  switch (rol) {
    case 'ADMIN':
      return ROUTES.ADMIN;
    case 'ESTUDIANTE':
    default:
      return ROUTES.CATALOGO;
  }
}

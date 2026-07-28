import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useAuthStore } from '@/store/authStore';
import { ROUTES } from '@/constants';
import { FullPageSpinner } from '@/components/common/LoadingSpinner';
import type { UserRole } from '@/types/auth.types';

interface Props {
  requiredRole?: UserRole;
}

/**
 * Guard de ruta con tres estados:
 *   1. Hidratando desde localStorage  → spinner (evita flash de login)
 *   2. No autenticado                 → redirect a HOME con estado de origen
 *   3. Rol insuficiente               → redirect a HOME
 *   4. OK                             → renderiza <Outlet />
 */
export function ProtectedRoute({ requiredRole }: Props) {
  const { isAuthenticated, isHydrated, user } = useAuthStore();
  const location = useLocation();

  // Esperamos que zustand/persist termine de hidratar del localStorage
  if (!isHydrated) {
    return <FullPageSpinner />;
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to={ROUTES.HOME}
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  if (requiredRole && user?.rol !== requiredRole) {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  return <Outlet />;
}

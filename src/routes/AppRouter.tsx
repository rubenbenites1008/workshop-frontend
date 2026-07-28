import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import { MainLayout } from '@/layouts/MainLayout';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { FullPageSpinner } from '@/components/common/LoadingSpinner';

// Lazy-loaded pages
const LandingPage      = lazy(() => import('@/pages/LandingPage'));
const CatalogoPage     = lazy(() => import('@/pages/CatalogoPage'));
const ClaseDetallePage = lazy(() => import('@/pages/ClaseDetallePage'));
const PlayerPage       = lazy(() => import('@/pages/PlayerPage'));
const MisClasesPage    = lazy(() => import('@/pages/MisClasesPage'));
const PerfilPage       = lazy(() => import('@/pages/PerfilPage'));
const OnboardingNivelPage = lazy(() => import('@/pages/OnboardingNivelPage'));
const AdminPage        = lazy(() => import('@/pages/AdminPage'));
const CallbackPage     = lazy(() => import('@/pages/auth/CallbackPage'));
const NotFoundPage     = lazy(() => import('@/pages/NotFoundPage'));

function withLayout(Page: React.ComponentType) {
  return (
    <MainLayout>
      <Suspense fallback={<FullPageSpinner />}>
        <Page />
      </Suspense>
    </MainLayout>
  );
}

const router = createBrowserRouter([
  // ── Rutas públicas ──────────────────────────────────────────────────────────
  { path: '/',               element: withLayout(LandingPage) },
  { path: '/catalogo',       element: withLayout(CatalogoPage) },
  { path: '/clases/:claseId',element: withLayout(ClaseDetallePage) },
  { path: '/auth/callback',  element: withLayout(CallbackPage) },
  // Publica: muestra la biblioteca si hay sesion, o una invitacion a registrarse si no la hay
  { path: '/mis-clases',     element: withLayout(MisClasesPage) },

  // ── Rutas protegidas (autenticado) ──────────────────────────────────────────
  {
    element: <ProtectedRoute />,
    children: [
      { path: '/clases/:claseId/leccion/:leccionId', element: withLayout(PlayerPage) },
      { path: '/perfil',                             element: withLayout(PerfilPage) },
      { path: '/mi-nivel',                           element: withLayout(OnboardingNivelPage) },
    ],
  },

  // ── Rutas solo ADMIN ────────────────────────────────────────────────────────
  {
    element: <ProtectedRoute requiredRole="ADMIN" />,
    children: [
      { path: '/admin', element: withLayout(AdminPage) },
    ],
  },

  // ── 404 ─────────────────────────────────────────────────────────────────────
  { path: '*', element: withLayout(NotFoundPage) },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
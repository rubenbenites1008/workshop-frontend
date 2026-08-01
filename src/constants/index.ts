export const APP_NAME = 'Nymeria Workshop';

export const ROUTES = {
  HOME:          '/',
  INICIO:        '/',
  CATALOGO:      '/catalogo',
  CLASE:         '/clases/:id',
  PLAYER:        '/clases/:claseId/leccion/:leccionId',
  MIS_CLASES:    '/mis-clases',
  PERFIL:        '/perfil',
  ONBOARDING_NIVEL: '/mi-nivel',
  ADMIN:         '/admin',
  AUTH_CALLBACK: '/auth/callback',
} as const;

export const QUERY_KEYS = {
  CLASES:         (nivel?: string) => ['clases', nivel ?? 'todos'] as const,
  CLASE_DETALLE:  (id: string) => ['clases', id] as const,
  CLASE_LECCIONES: (id: string) => ['clases', id, 'lecciones'] as const,
  MIS_CLASES:     ['mis-clases'] as const,
  COMPRAS:        ['compras'] as const,
  MIS_COMPRAS:    ['compras', 'mis-cursos'] as const,
  ADMIN_COMPRAS:  ['compras', 'admin', 'all'] as const,
  PROGRESO:       (claseId: string) => ['progreso', claseId] as const,
  REVIEWS:        (claseId: string) => ['reviews', claseId] as const,
  VIDEO:          (leccionId: string) => ['video', leccionId] as const,
  NOTIFICACIONES:        ['notificaciones'] as const,
  NOTIFICACIONES_COUNT:  ['notificaciones', 'no-leidas', 'count'] as const,
} as const;

export const ESTADO_COMPRA_LABEL: Record<string, string> = {
  PENDIENTE:  'En revisión',
  VERIFICADO: 'Acceso activo',
  RECHAZADO:  'Rechazada',
};

export const ESTADO_COMPRA_COLOR: Record<string, string> = {
  PENDIENTE:  'text-amber-400 bg-amber-400/10 border-amber-400/20',
  VERIFICADO: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  RECHAZADO:  'text-red-400 bg-red-400/10 border-red-400/20',
};

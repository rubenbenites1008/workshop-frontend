/**
 * Construye la URL de autorización de Google OAuth2.
 * El usuario es redirigido aquí al hacer click en "Iniciar con Google".
 */
export function getGoogleAuthUrl(): string {
  const clientId   = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const redirectUri = import.meta.env.VITE_GOOGLE_REDIRECT_URI;

  if (!clientId || !redirectUri) {
    console.error(
      '[googleAuth] Faltan variables de entorno VITE_GOOGLE_CLIENT_ID o VITE_GOOGLE_REDIRECT_URI'
    );
  }

  const params = new URLSearchParams({
    client_id:     clientId ?? '',
    redirect_uri:  redirectUri ?? '',
    response_type: 'code',
    scope:         'openid profile email',
    access_type:   'offline',
    prompt:        'select_account',
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

/**
 * Extrae el ?code= de la query string tras el redirect de Google.
 */
export function extractCodeFromUrl(search: string): string | null {
  return new URLSearchParams(search).get('code');
}

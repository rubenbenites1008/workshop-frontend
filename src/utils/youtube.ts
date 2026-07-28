const APP_URL = import.meta.env.VITE_APP_URL ?? 'http://localhost:5173';

/**
 * Construye la URL de embed de YouTube con parámetros seguros.
 */
export function buildEmbedUrl(videoId: string, autoplay = false): string {
  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    controls: '1',
    origin: APP_URL,
  });

  if (autoplay) params.set('autoplay', '1');

  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}

/**
 * Construye la URL de thumbnail de YouTube.
 */
export function buildThumbnailUrl(
  videoId: string,
  quality: 'default' | 'mqdefault' | 'hqdefault' | 'maxresdefault' = 'hqdefault'
): string {
  return `https://img.youtube.com/vi/${videoId}/${quality}.jpg`;
}

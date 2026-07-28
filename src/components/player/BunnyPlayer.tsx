import { useEffect, useRef, useState } from 'react';

const PLAYER_JS_SRC = 'https://assets.mediadelivery.net/playerjs/playerjs-latest.min.js';

type PlayerJsEvent = 'ready' | 'play' | 'pause' | 'ended' | 'timeupdate' | 'progress' | 'error';

interface PlayerJsPlayer {
  on: (event: PlayerJsEvent, callback: (data?: unknown) => void) => void;
  off: (event: PlayerJsEvent, callback?: (data?: unknown) => void) => void;
  supports: (type: 'method' | 'event', name: string) => boolean;
}

declare global {
  interface Window {
    playerjs?: {
      Player: new (iframe: HTMLIFrameElement) => PlayerJsPlayer;
    };
  }
}

interface Props {
  videoUrl: string;
  expiresAt: number;
  titulo: string;
  onEnd?: () => void;
  onRefreshNeeded?: () => void;
}

let playerJsPromise: Promise<void> | null = null;

function loadPlayerJs() {
  if (window.playerjs?.Player) return Promise.resolve();
  if (playerJsPromise) return playerJsPromise;

  playerJsPromise = new Promise((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>(`script[src="${PLAYER_JS_SRC}"]`);

    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(), { once: true });
      existingScript.addEventListener('error', () => reject(new Error('No se pudo cargar player.js')), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = PLAYER_JS_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('No se pudo cargar player.js'));
    document.head.appendChild(script);
  });

  return playerJsPromise;
}

function withBunnyPlayerApiEnabled(url: string) {
  try {
    const parsedUrl = new URL(url);

    if (!parsedUrl.searchParams.has('enableControls')) {
      parsedUrl.searchParams.set('enableControls', 'true');
    }

    return parsedUrl.toString();
  } catch {
    return url;
  }
}

export function BunnyPlayer({ videoUrl, expiresAt, titulo, onEnd, onRefreshNeeded }: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const playerUrl = withBunnyPlayerApiEnabled(videoUrl);

  useEffect(() => {
    const now = Math.floor(Date.now() / 1000);
    const secondsUntilExpiry = expiresAt - now;
    const refreshIn = Math.max((secondsUntilExpiry - 300) * 1000, 0);

    refreshTimerRef.current = setTimeout(() => {
      onRefreshNeeded?.();
    }, refreshIn);

    return () => {
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    };
  }, [expiresAt, onRefreshNeeded]);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return undefined;

    let player: PlayerJsPlayer | null = null;
    let isMounted = true;
    let endedListenerAttached = false;

    const handleEnded = () => {
      onEnd?.();
    };

    void loadPlayerJs()
      .then(() => {
        if (!isMounted || !window.playerjs?.Player) return;

        player = new window.playerjs.Player(iframe);
        player.on('ready', () => {
          if (!isMounted || !iframe.isConnected) return;

          if (player?.supports('event', 'ended')) {
            player.on('ended', handleEnded);
            endedListenerAttached = true;
          }
        });
      })
      .catch(() => {
        // The iframe still plays; only automatic completion depends on player.js.
      });

    return () => {
      isMounted = false;

      if (!player || !endedListenerAttached || !iframe.contentWindow) return;

      try {
        player.off('ended', handleEnded);
      } catch {
        // Bunny/player.js calls postMessage during off(); the iframe may already be gone while routing.
      }
    };
  }, [onEnd, playerUrl]);

  return (
    <div className="relative w-full" style={{ aspectRatio: '16/9' }}>
      {isLoading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-black/80">
          <div className="flex flex-col items-center gap-3">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-violet-500 border-t-transparent" />
            <p className="text-sm text-white/70">Cargando video...</p>
          </div>
        </div>
      )}

      <iframe
        ref={iframeRef}
        src={playerUrl}
        title={titulo}
        loading="lazy"
        allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
        onLoad={() => setIsLoading(false)}
        className="absolute inset-0 h-full w-full rounded-xl border-0"
      />
    </div>
  );
}

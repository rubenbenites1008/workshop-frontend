import { useEffect, useState } from 'react';

import { usePushNotifications } from '@/hooks/usePushNotifications';

const STORAGE_KEY_DISMISSED = 'push_banner_dismissed';

export function PushOptInBanner() {
  const { puedeOfrecerActivacion, activar, activando } = usePushNotifications();
  const [descartado, setDescartado] = useState(false);

  useEffect(() => {
    setDescartado(localStorage.getItem(STORAGE_KEY_DISMISSED) === 'true');
  }, []);

  if (!puedeOfrecerActivacion || descartado) return null;

  const cerrar = () => {
    localStorage.setItem(STORAGE_KEY_DISMISSED, 'true');
    setDescartado(true);
  };

  return (
    <div className="border-b border-surface-border bg-surface-secondary">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-4 py-3 text-center sm:flex-row sm:justify-between sm:text-left">
        <p className="text-sm text-ink-secondary">
          <span className="font-medium text-ink-primary">Activa las notificaciones</span> — entérate
          al instante cuando aprueben tu compra o publiquemos una clase nueva.
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={activar}
            disabled={activando}
            className="inline-flex h-8 items-center justify-center rounded bg-brand-500 px-3 text-xs font-medium text-white transition hover:bg-brand-600 disabled:opacity-60"
          >
            {activando ? 'Activando…' : 'Activar'}
          </button>
          <button
            onClick={cerrar}
            aria-label="Cerrar"
            className="inline-flex h-8 w-8 items-center justify-center rounded text-ink-muted transition hover:bg-surface-tertiary hover:text-ink-primary"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}
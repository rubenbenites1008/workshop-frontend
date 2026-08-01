import { useEffect, useRef, useState } from 'react';
import { BellIcon } from '@heroicons/react/24/outline';

import {
  useNotificacionesNoLeidasCount,
  useNotificaciones,
  useMarcarNotificacionesLeidas,
} from '@/hooks/useNotificaciones';
import type { NotificacionDto } from '@/api/notificacionesApi';

function formatearFecha(iso: string): string {
  const fecha = new Date(iso);
  const ahoraMs = Date.now() - fecha.getTime();
  const minutos = Math.floor(ahoraMs / 60_000);

  if (minutos < 1) return 'justo ahora';
  if (minutos < 60) return `hace ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `hace ${horas} h`;
  const dias = Math.floor(horas / 24);
  return `hace ${dias} d`;
}

function NotificacionItem({ notificacion }: { notificacion: NotificacionDto }) {
  return (
    <div
      className={[
        'flex flex-col gap-0.5 border-b border-surface-border px-4 py-3 last:border-b-0',
        !notificacion.leida ? 'bg-brand-500/5' : '',
      ].join(' ')}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-white">{notificacion.titulo}</span>
        {!notificacion.leida && (
          <span className="h-2 w-2 shrink-0 rounded-full bg-gradient-brand" />
        )}
      </div>
      <p className="text-sm text-ink-secondary">{notificacion.mensaje}</p>
      <span className="text-xs text-ink-secondary/70">{formatearFecha(notificacion.creadoEn)}</span>
    </div>
  );
}

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { data: noLeidas = 0 } = useNotificacionesNoLeidasCount();
  const { data: notificaciones, isLoading } = useNotificaciones(10, open);
  const marcarLeidas = useMarcarNotificacionesLeidas();

  // Cerrar al hacer click afuera
  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next && noLeidas > 0) {
      marcarLeidas.mutate();
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={handleToggle}
        aria-label="Notificaciones"
        className="relative flex h-9 w-9 items-center justify-center rounded-full border border-surface-border bg-gray-900 transition hover:border-brand-500/50"
      >
        <BellIcon className="h-5 w-5 text-white" />
        {noLeidas > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gradient-brand px-1 text-[10px] font-semibold text-white">
            {noLeidas > 9 ? '9+' : noLeidas}
          </span>
        )}
      </button>

      {open && (
        <div className="card animate-slide-up absolute right-0 top-11 z-50 w-80 overflow-hidden p-0">
          <div className="border-b border-surface-border px-4 py-3">
            <span className="text-sm font-semibold text-white">Notificaciones</span>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {isLoading && (
              <p className="px-4 py-6 text-center text-sm text-ink-secondary">Cargando…</p>
            )}
            {!isLoading && notificaciones?.length === 0 && (
              <p className="px-4 py-6 text-center text-sm text-ink-secondary">
                No tienes notificaciones todavía.
              </p>
            )}
            {notificaciones?.map((n) => (
              <NotificacionItem key={n.id} notificacion={n} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
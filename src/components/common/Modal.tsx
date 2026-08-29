import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface Props {
  open:       boolean;
  onClose:    () => void;
  title?:     string;
  children:   ReactNode;
  className?: string;
}

export function Modal({ open, onClose, title, children, className = '' }: Props) {
  const panelWidthClass = className || 'max-w-md';

  // Cerrar con Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onClose]);

  // Bloquear scroll del body
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div

      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className={[
          'relative z-10 w-full rounded-lg border border-surface-border',
          'bg-gray-900 shadow-xl animate-slide-up',
          panelWidthClass,
        ].join(' ')}
      >
        {/* Header */}
        {title && (
          <div className="flex items-center justify-between border-b border-surface-border px-5 py-4">
            <h2 className="font-display text-lg font-medium text-ink-primary">{title}</h2>
            <button
              onClick={onClose}
              className="rounded p-1 text-ink-muted transition hover:text-ink-primary"
              aria-label="Cerrar"
            >
              ✕
            </button>
          </div>
        )}

        {/* Body */}
        <div className="px-5 py-5">{children}</div>
      </div>
    </div>,
    document.body
  );
}

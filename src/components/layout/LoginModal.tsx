import { Modal } from '@/components/common/Modal';
import { GoogleLoginButton } from '@/components/common/GoogleLoginButton';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function LoginModal({ open, onClose }: Props) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      className="w-full max-w-md sm:max-w-lg lg:max-w-4xl xl:max-w-5xl overflow-hidden rounded-xl shadow-2xl"
    >
      <div className="grid sm:grid-cols-2">
        {/* Panel izquierdo */}
        <div className="hidden sm:flex items-center justify-center bg-white p-12">
          <img src="/images/crearte.png" alt="CreArte" className="h-24 w-auto lg:h-36 drop-shadow-lg" />
        </div>

        {/* Panel derecho */}
        <div className="relative flex flex-col justify-center gap-8 p-8 sm:p-10 bg-gradient-brand">
          {/* Botón cerrar */}
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="absolute right-4 top-4 rounded-full p-2 text-black transition hover:bg-surface-tertiary hover:text-ink-primary"
          >
            ✕
          </button>

          {/* Logo en mobile */}
          <img src="/images/crearte.png" alt="CreArte" className="h-12 w-auto sm:hidden mx-auto" />

          {/* Texto */}
          <div className="text-center sm:text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-black">Bienvenido(a)"</p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold leading-snug text-ink-primary">
              Inicia sesión para continuar tu aprendizaje
            </h2>
            <p className="mt-3 text-sm text-black">
              Accede con tu cuenta de Google para sincronizar tu progreso y tus clases.
            </p>
          </div>

          {/* Botón login */}
          <GoogleLoginButton className="w-full h-12 text-sm font-medium shadow-md transition hover:shadow-lg bg-surface text-white" />
        </div>
      </div>
    </Modal>
  );
}


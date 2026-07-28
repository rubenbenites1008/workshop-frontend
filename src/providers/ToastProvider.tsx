import { Toaster } from 'sonner';

export function ToastProvider() {
  return (
    <Toaster
      position="bottom-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: '#1a1714',
          border: '1px solid #2e2820',
          color: '#f5f0ea',
          fontFamily: '"DM Sans", sans-serif',
          fontSize: '14px',
        },
      }}
      richColors
      closeButton
    />
  );
}

// Re-export para uso conveniente desde cualquier parte
export { toast } from 'sonner';

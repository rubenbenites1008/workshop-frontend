import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { ReactQueryProvider } from '@/providers/ReactQueryProvider';
import { ToastProvider } from '@/providers/ToastProvider';
import { AppRouter } from '@/routes/AppRouter';
import '@/styles/globals.css';

const root = document.getElementById('root');
if (!root) throw new Error('No se encontró el elemento #root en el DOM.');

createRoot(root).render(
  <StrictMode>
    <ReactQueryProvider>
      <AppRouter />
      <ToastProvider />
    </ReactQueryProvider>
  </StrictMode>
);

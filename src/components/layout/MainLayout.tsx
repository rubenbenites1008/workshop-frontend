import { type ReactNode } from 'react';

import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { PushOptInBanner } from '@/components/layout/PushOptInBanner';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

interface Props {
  children: ReactNode;
}

export function MainLayout({ children }: Props) {
  return (
    <div className="flex min-h-screen flex-col bg-surface font-body text-ink-primary">
      <Navbar />
      <PushOptInBanner />
      <main className="flex-1">
        <ErrorBoundary>{children}</ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}
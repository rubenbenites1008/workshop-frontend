import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  override render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4 px-4 text-center">
          <p className="font-display text-2xl text-ink-primary">Algo salió mal</p>
          <p className="max-w-md text-sm text-ink-secondary">
            {this.state.error?.message ?? 'Error inesperado en la aplicación.'}
          </p>
          <button
            onClick={this.handleReset}
            className="mt-2 rounded border border-brand-500 px-5 py-2 text-sm text-brand-400 transition hover:bg-brand-500/10"
          >
            Reintentar
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

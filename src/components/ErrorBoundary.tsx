import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const raw = error instanceof Error ? error.message : String(error);
    let friendly = 'Ocorreu um erro inesperado ao sincronizar seus dados.';
    try {
      const parsed = JSON.parse(raw) as { error?: string; operationType?: string; path?: string };
      if (parsed && parsed.error) {
        if (parsed.error.includes('Quota exceeded')) {
          friendly = 'Limite diário gratuito do Firestore atingido. Tente novamente amanhã.';
        } else if (parsed.error.includes('Missing or insufficient permissions')) {
          friendly = `Permissão insuficiente ao acessar (${parsed.operationType ?? 'operação'} em ${parsed.path ?? 'recurso'}).`;
        } else {
          friendly = parsed.error;
        }
      }
    } catch {
      if (raw) friendly = raw;
    }
    return { hasError: true, message: friendly };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-surface-container-lowest border border-outline-variant/30 p-6 shadow-lg text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-error-container text-on-error-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[30px]">error</span>
            </div>
            <h2 className="font-display font-bold text-xl text-on-surface">
              Algo precisa de atenção
            </h2>
            <p className="text-sm text-on-surface-variant leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="h-11 px-5 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:bg-primary transition-colors cursor-pointer"
            >
              Recarregar aplicativo
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

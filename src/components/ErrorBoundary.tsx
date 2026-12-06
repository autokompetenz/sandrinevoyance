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

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Une erreur inattendue est survenue.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white dark:bg-neutral-950 text-neutral-950 dark:text-neutral-50 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-8">
            <p className="text-xs tracking-wide text-neutral-500 dark:text-neutral-400 mb-2">
              Sandrine Voyance
            </p>
            <h1 className="font-display text-3xl text-neutral-950 dark:text-white mb-3">
              Interruption momentanée
            </h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed mb-6">
              L’espace client a rencontré une difficulté technique. Vous pouvez
              actualiser la page pour reprendre votre navigation en toute sécurité.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-medium bg-black text-white dark:bg-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors whitespace-nowrap"
            >
              Actualiser la page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

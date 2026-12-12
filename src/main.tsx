import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8F5] text-[#1F2937] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E5E0D8] rounded-2xl p-8 text-center space-y-4">
            <h1 className="font-display text-2xl font-semibold">
              Ha ocurrido un problema al cargar la pantalla
            </h1>
            <p className="text-[17px] text-[#4B5563]">
              Pulsa el botón para recargar la aplicación manteniendo tu progreso
              guardado.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[50px] px-6 py-3 rounded-xl bg-[#4D7C6F] text-white font-semibold cursor-pointer"
            >
              Recargar aplicación
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>
);

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  if (import.meta.env.DEV) {
    // In dev/preview mode, unregister any previously installed SW & clear stale dev caches
    navigator.serviceWorker
      .getRegistrations()
      .then((registrations) => {
        registrations.forEach((registration) => {
          void registration.unregister();
        });
      })
      .catch(() => undefined);
    if ('caches' in window) {
      caches
        .keys()
        .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
        .catch(() => undefined);
    }
  } else {
    // In production (Vercel/Netlify), register the PWA Service Worker cleanly
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Ignore registration failure in restricted preview frames
      });
    });
  }
}

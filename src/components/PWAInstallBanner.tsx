import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

/**
 * Discreet, accessible bottom PWA install banner.
 * Appears only when the browser supports installation (`beforeinstallprompt`)
 * or on iOS Safari (manual Add to Home Screen instructions), and hides
 * automatically if already installed or dismissed by the user.
 */
export const PWAInstallBanner: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, isDismissed, install, dismiss } =
    usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled || isDismissed) {
    return null;
  }

  if (!isInstallable && !isIOS) {
    return null;
  }

  return (
    <>
      <aside
        aria-label="Instalar aplicación"
        className="no-print fixed bottom-[74px] md:bottom-5 left-4 right-4 md:left-auto md:right-6 z-40 max-w-md md:w-auto mx-auto"
      >
        <div className="bg-white border-2 border-[#C6D8D1] rounded-2xl shadow-lg px-4 py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
          {isInstallable ? (
            <button
              type="button"
              onClick={() => void install()}
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#4D7C6F] hover:bg-[#3D655A] text-white font-semibold text-[15px] transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Download className="w-5 h-5 shrink-0" />
              <span>Instalar App en tu móvil o PC</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowIOSGuide(true)}
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#4D7C6F] hover:bg-[#3D655A] text-white font-semibold text-[15px] transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Share className="w-5 h-5 shrink-0" />
              <span>Instalar App en iPhone / iPad</span>
            </button>
          )}

          <button
            type="button"
            onClick={dismiss}
            aria-label="Descartar aviso de instalación"
            title="Ahora no"
            className="min-h-[48px] min-w-[48px] rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] hover:bg-[#EFECE5] text-[#4B5563] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </aside>

      {showIOSGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          className="no-print fixed inset-0 z-50 bg-[#1F2937]/60 backdrop-blur-xs p-4 flex items-center justify-center"
        >
          <div className="w-full max-w-md bg-white border border-[#E5E0D8] rounded-2xl p-6 sm:p-7 space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <h2 id="ios-install-title" className="type-h3 text-[#1F2937]">
                Instalar en iPhone o iPad
              </h2>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Cerrar instrucciones"
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#E5E0D8] flex items-center justify-center text-[#4B5563] hover:bg-[#FAF8F5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <ol className="space-y-3 list-decimal list-inside type-body text-[#1F2937]">
              <li>
                Pulsa el botón <strong>Compartir</strong> en la barra inferior de
                Safari.
              </li>
              <li>
                Desliza hacia abajo y selecciona{' '}
                <strong>Añadir a pantalla de inicio</strong>.
              </li>
              <li>
                Pulsa <strong>Añadir</strong> para abrir Tai Chi en Silla como
                una aplicación.
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full min-h-[50px] px-5 py-3 rounded-xl bg-[#4D7C6F] hover:bg-[#3D655A] text-white font-semibold type-btn transition-colors cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};

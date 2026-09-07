import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Download, Share2, PlusSquare, X, Smartphone } from 'lucide-react';

export const PWAInstallBanner: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [isDismissed, setIsDismissed] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  // Se è già installata o l'utente ha chiuso il banner, non mostrare nulla
  if (isInstalled || isDismissed) return null;

  // Se non è né installabile tramite prompt né iOS, non mostrare nulla
  if (!isInstallable && !isIOS) return null;

  return (
    <aside aria-label="Installazione PWA" className="bg-gradient-to-r from-blue-600 via-purple-600 to-rose-500 text-white rounded-2xl p-3.5 mb-4 shadow-md flex items-center justify-between gap-3 text-xs">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center flex-shrink-0">
          <Smartphone className="w-4 h-4 text-white" />
        </div>
        <div className="min-w-0">
          <p className="font-bold truncate">Installa Plouple sullo smartphone</p>
          <p className="text-[11px] text-white/80 truncate">
            Accesso rapido a tutto schermo e notifiche istantanee
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        {isInstallable && (
          <button
            onClick={promptInstall}
            className="px-3 py-1.5 rounded-xl bg-white text-purple-700 font-bold text-xs shadow-sm hover:bg-white/95 active:scale-95 transition-all flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Installa</span>
          </button>
        )}

        {isIOS && !isInstallable && (
          <button
            onClick={() => setShowIosGuide(true)}
            className="px-3 py-1.5 rounded-xl bg-white text-purple-700 font-bold text-xs shadow-sm hover:bg-white/95 active:scale-95 transition-all flex items-center gap-1"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Come installare</span>
          </button>
        )}

        <button
          onClick={() => setIsDismissed(true)}
          className="p-1 rounded-lg text-white/70 hover:text-white transition-colors"
          title="Chiudi avviso"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Guida Pop-up per iOS Safari */}
      {showIosGuide && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in text-slate-800 dark:text-white">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">Installa su iPhone (Safari)</h3>
              <button
                onClick={() => setShowIosGuide(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
              <li className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900/60 dark:text-purple-300 font-bold flex items-center justify-center flex-shrink-0">
                  1
                </span>
                <span>Tocca l'icona <strong>Condividi</strong> (<Share2 className="w-3.5 h-3.5 inline mx-0.5" />) nella barra in basso di Safari.</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900/60 dark:text-purple-300 font-bold flex items-center justify-center flex-shrink-0">
                  2
                </span>
                <span>Scorri l'elenco e tocca <strong>"Aggiungi a schermata Home"</strong> (<PlusSquare className="w-3.5 h-3.5 inline mx-0.5" />).</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900/60 dark:text-purple-300 font-bold flex items-center justify-center flex-shrink-0">
                  3
                </span>
                <span>Conferma toccando <strong>Aggiungi</strong> in alto a destra. Fatto! 🎉</span>
              </li>
            </ol>

            <button
              onClick={() => setShowIosGuide(false)}
              className="w-full py-2.5 rounded-xl bg-purple-600 text-white font-bold text-xs"
            >
              Ho capito
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};

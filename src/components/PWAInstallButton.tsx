import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Download, ExternalLink, Github, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../utils/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSModal, setShowIOSModal] = useState(false);
  const [showGithubModal, setShowGithubModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const appUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://github.com';

  const copyUrl = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(appUrl).then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  return (
    <>
      <div className="flex items-center gap-1.5">
        {isInstalled ? (
          <span
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[var(--jk-surface-muted)] text-[var(--jk-success)] text-xs font-semibold"
            title="Aplicación instalada en tu dispositivo"
          >
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            {!compact && <span>PWA Instalada</span>}
          </span>
        ) : isInstallable ? (
          <button
            type="button"
            onClick={install}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--jk-accent)] text-[var(--jk-accent-ink)] text-xs font-bold shadow-xs hover:bg-[var(--jk-accent-hover)] transition cursor-pointer shrink-0"
            title="Instalar en tu dispositivo Android o Escritorio"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{compact ? 'Instalar' : 'Instalar App'}</span>
          </button>
        ) : isIOS ? (
          <button
            type="button"
            onClick={() => setShowIOSModal(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl jk-btn-secondary text-xs font-semibold cursor-pointer shrink-0"
            title="Instrucciones para instalar en iPhone/iPad"
          >
            <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{compact ? 'iOS' : 'Instalar iOS'}</span>
          </button>
        ) : null}

        {/* GitHub / PWA URL Action */}
        <button
          type="button"
          onClick={() => setShowGithubModal(true)}
          className="inline-flex items-center gap-1 p-1.5 sm:px-2 sm:py-1.5 rounded-xl jk-btn-secondary text-xs font-medium cursor-pointer shrink-0"
          title="Obtener URL y despliegue GitHub PWA"
          aria-label="GitHub PWA URL"
        >
          <Github className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">PWA Link</span>
        </button>
      </div>

      {/* iOS Safari Guide Modal */}
      {showIOSModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-[var(--jk-surface)] border border-[var(--jk-border)] p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--jk-border-subtle)]">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-[var(--jk-accent)]" />
                <h3 className="text-sm font-bold text-[var(--jk-text)]">Instalar en iPhone / iPad</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSModal(false)}
                className="p-1 rounded-lg text-[var(--jk-text-secondary)] hover:bg-[var(--jk-surface-muted)] cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="mt-4 space-y-3 text-xs text-[var(--jk-text-secondary)] list-decimal list-inside">
              <li className="leading-relaxed">
                Abre esta app en <strong className="text-[var(--jk-text)]">Safari</strong> en tu dispositivo iOS.
              </li>
              <li className="leading-relaxed">
                Toca el botón <strong className="text-[var(--jk-text)]">Compartir</strong> (ícono de recuadro con flecha hacia arriba).
              </li>
              <li className="leading-relaxed">
                Desplázate hacia abajo y selecciona <strong className="text-[var(--jk-text)]">Añadir a pantalla de inicio</strong>.
              </li>
              <li className="leading-relaxed">
                Confirma tocando <strong className="text-[var(--jk-text)]">Añadir</strong> en la esquina superior derecha.
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSModal(false)}
              className="mt-5 w-full py-2 rounded-xl jk-btn-primary text-xs font-semibold cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>,
        document.body
      )}

      {/* GitHub PWA Deployment & Direct URL Modal */}
      {showGithubModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-[var(--jk-surface)] border border-[var(--jk-border)] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--jk-border-subtle)]">
              <div className="flex items-center gap-2">
                <Github className="w-5 h-5 text-[var(--jk-accent)]" />
                <h3 className="text-sm font-bold text-[var(--jk-text)]">PWA & GitHub Deployment</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGithubModal(false)}
                className="p-1 rounded-lg text-[var(--jk-text-secondary)] hover:bg-[var(--jk-surface-muted)] cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[var(--jk-text-secondary)] leading-relaxed">
              JAMKAI Creator OS cuenta con manifiesto <code className="font-mono text-[var(--jk-accent)]">manifest.json</code>, Service Worker <code className="font-mono text-[var(--jk-accent)]">sw.js</code> e iconos nativos 192x192 / 512x512 adaptables a Android, iOS y escritorio.
            </p>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-[var(--jk-text-muted)] block">
                URL de instalación PWA actual
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={appUrl}
                  className="flex-1 px-3 py-1.5 rounded-xl jk-input text-xs font-mono select-all"
                />
                <button
                  type="button"
                  onClick={copyUrl}
                  className="px-3 py-1.5 rounded-xl jk-btn-secondary text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[var(--jk-success)]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copiada' : 'Copiar'}</span>
                </button>
              </div>
            </div>

            <div className="p-3 rounded-xl jk-surface-muted text-[11px] space-y-1.5 text-[var(--jk-text-secondary)]">
              <p className="font-semibold text-[var(--jk-text)] flex items-center gap-1.5">
                <ExternalLink className="w-3.5 h-3.5 text-[var(--jk-accent)]" />
                <span>Instalación desde GitHub Pages / Dominio Propio</span>
              </p>
              <p>
                1. Sube este repositorio a tu cuenta de GitHub.
              </p>
              <p>
                2. Habilita <strong>GitHub Pages</strong> o despliega en cualquier host HTTPS.
              </p>
              <p>
                3. La PWA detectará automáticamente la URL y mostrará el botón de instalación nativo en Android y Chrome.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowGithubModal(false)}
              className="w-full py-2 rounded-xl jk-btn-primary text-xs font-semibold cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

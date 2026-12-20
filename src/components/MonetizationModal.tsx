import { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Key,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import {
  generateCommercialCertificate,
  loadLicenseState,
  saveLicenseState,
  validateLicenseKey,
  type LicenseState,
  type LicenseTier,
} from '../utils/license';
import { MonetizationArt } from './common/PastelIllustrations';

interface MonetizationModalProps {
  open: boolean;
  onClose: () => void;
  onShowToast: (msg: string) => void;
}

export function MonetizationModal({ open, onClose, onShowToast }: MonetizationModalProps) {
  const [license, setLicense] = useState<LicenseState>(() => loadLicenseState());
  const [keyInput, setKeyInput] = useState('');
  const [entityInput, setEntityInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [certCopied, setCertCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setLicense(loadLicenseState());
      setErrorMsg('');
      setSuccessMsg('');
    }
  }, [open]);

  if (!open) return null;

  const handleActivate = () => {
    setErrorMsg('');
    setSuccessMsg('');

    const validation = validateLicenseKey(keyInput);
    if (!validation.valid) {
      setErrorMsg(validation.error || 'Clave de licencia inválida.');
      return;
    }

    const updated: LicenseState = {
      ...license,
      tier: validation.tier,
      licenseKey: keyInput.trim().toUpperCase(),
      commercialEntity: entityInput.trim() || 'Licenciatario Verificado',
      activatedAt: new Date().toISOString(),
      isValid: true,
    };

    saveLicenseState(updated);
    setLicense(updated);
    setSuccessMsg(`¡Licencia ${validation.tier === 'enterprise_commercial' ? 'Enterprise' : 'Creator Pro'} activada correctamente!`);
    onShowToast('Licencia comercial activada');
  };

  const handleDownloadCert = () => {
    const certJson = generateCommercialCertificate(license);
    const blob = new Blob([certJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `JAMKAI-Commercial-Certificate-${license.tier}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast('Certificado comercial descargado');
  };

  const handleCopyCert = () => {
    const certJson = generateCommercialCertificate(license);
    navigator.clipboard.writeText(certJson);
    setCertCopied(true);
    setTimeout(() => setCertCopied(false), 2000);
    onShowToast('Certificado copiado al portapapeles');
  };

  const tierBadge = (tier: LicenseTier) => {
    if (tier === 'enterprise_commercial') {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
          Enterprise Commercial
        </span>
      );
    }
    if (tier === 'creator_pro') {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
          Creator Pro (Gumroad)
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-teal-500/20 text-teal-400 border border-teal-500/30">
        Free Local Edition
      </span>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[var(--jk-surface)] border border-[var(--jk-border)] p-6 sm:p-8 shadow-2xl space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--jk-border-subtle)]">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[var(--jk-accent)]" />
              <h2 className="text-lg font-bold text-[var(--jk-text)]">
                Monetización & Licenciamiento Comercial
              </h2>
            </div>
            <p className="text-xs text-[var(--jk-text-secondary)]">
              Distribución lista para Gumroad y Lemon Squeezy en total cumplimiento con políticas de Google y terceros.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-[var(--jk-text-secondary)] hover:bg-[var(--jk-surface-muted)] cursor-pointer"
            aria-label="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pastel Graphic */}
        <div className="p-3 rounded-2xl jk-surface-muted flex items-center justify-center">
          <MonetizationArt className="w-full h-24 sm:h-28" />
        </div>

        {/* Current License Status */}
        <div className="p-4 rounded-2xl border border-[var(--jk-border)] bg-[var(--jk-canvas)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[var(--jk-text-muted)]">Nivel de Licencia:</span>
              {tierBadge(license.tier)}
            </div>
            <p className="text-xs text-[var(--jk-text-secondary)]">
              {license.licenseKey
                ? `Clave activa: ${license.licenseKey.slice(0, 10)}... | Entidad: ${license.commercialEntity || 'Creator'}`
                : 'Uso personal y local habilitado. Actualiza a Pro para derechos comerciales y marca blanca.'}
            </p>
          </div>

          {/* Direct Gumroad CTA */}
          <a
            href={license.gumroadProductUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-white text-xs font-bold shadow-sm hover:brightness-110 transition cursor-pointer shrink-0"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Comprar en Gumroad</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Activation Form */}
        <div className="space-y-3.5 p-4 rounded-2xl border border-[var(--jk-border)] bg-[var(--jk-surface)]">
          <div className="flex items-center gap-2">
            <Key className="w-4 h-4 text-[var(--jk-accent)]" />
            <h3 className="text-sm font-bold text-[var(--jk-text)]">
              Activar Clave de Licencia (Gumroad / Directa)
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-[var(--jk-text-muted)] block mb-1">
                Clave de Producto (Gumroad Key)
              </label>
              <input
                type="text"
                placeholder="JAMKAI-PRO-XXXX-XXXX"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl jk-input text-xs font-mono"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[var(--jk-text-muted)] block mb-1">
                Nombre de Titular o Empresa
              </label>
              <input
                type="text"
                placeholder="Ej. Estudio Creativo SL"
                value={entityInput}
                onChange={(e) => setEntityInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl jk-input text-xs"
              />
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs text-rose-500 font-medium">{errorMsg}</p>
          )}

          {successMsg && (
            <p className="text-xs text-emerald-500 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>{successMsg}</span>
            </p>
          )}

          <div className="flex items-center justify-between gap-3 pt-2">
            <span className="text-[11px] text-[var(--jk-text-muted)]">
              Formato demo: <code className="font-mono text-[var(--jk-accent)]">JAMKAI-PRO-2026-X777</code>
            </span>
            <button
              type="button"
              onClick={handleActivate}
              className="px-4 py-2 rounded-xl jk-btn-primary text-xs font-bold cursor-pointer"
            >
              Activar Licencia
            </button>
          </div>
        </div>

        {/* Google & Third-Party Policy Compliance Statement */}
        <div className="p-4 rounded-2xl jk-surface-muted text-xs space-y-2 border border-[var(--jk-border-subtle)]">
          <div className="flex items-center gap-1.5 text-[var(--jk-text)] font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Garantía de Cumplimiento Normativo (Google & Terceros)</span>
          </div>
          <ul className="space-y-1 text-[11px] text-[var(--jk-text-secondary)] list-disc list-inside">
            <li>
              <strong>Políticas de Google Play & AI Studio</strong>: Sin recopilación de datos ocultos, sin telemetría invasiva. Cifrado Web Crypto AES-256 local-first.
            </li>
            <li>
              <strong>Términos de Gumroad & Lemon Squeezy</strong>: Modelo de licenciamiento transparente, sin cargos recurrentes fraudulentos ni dark patterns.
            </li>
            <li>
              <strong>Sin dependencias de terceros vulnerables</strong>: Operatividad completa offline y en modo PWA.
            </li>
          </ul>
        </div>

        {/* Commercial Certificate Export */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--jk-border-subtle)]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-semibold text-[var(--jk-text)]">
              Certificado de Licenciamiento
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyCert}
              className="px-3 py-1.5 rounded-xl jk-btn-secondary text-xs font-medium flex items-center gap-1 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{certCopied ? 'Copiado' : 'Copiar JSON'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCert}
              className="px-3 py-1.5 rounded-xl jk-btn-primary text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar Certificado</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

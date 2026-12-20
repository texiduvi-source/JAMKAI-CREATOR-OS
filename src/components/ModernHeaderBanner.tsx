import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Camera, Image as ImageIcon, Sparkles, Trash2, Sliders, ShieldCheck } from 'lucide-react';
import type { Locale } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

export type BannerPreset = 'pastel-aura' | 'cyber-indigo' | 'sunset-amber';

interface ModernHeaderBannerProps {
  locale: Locale;
  onOpenMonetization: () => void;
  vaultFingerprint: string;
}

const STORAGE_BANNER_KEY = 'jamkai_header_banner_v1';
const STORAGE_PRESET_KEY = 'jamkai_header_preset_v1';

export function ModernHeaderBanner({
  locale,
  onOpenMonetization,
  vaultFingerprint,
}: ModernHeaderBannerProps) {
  const [preset, setPreset] = useState<BannerPreset>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PRESET_KEY);
      if (saved === 'pastel-aura' || saved === 'cyber-indigo' || saved === 'sunset-amber') {
        return saved;
      }
    } catch {
      // fallback
    }
    return 'pastel-aura';
  });

  const [customImage, setCustomImage] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_BANNER_KEY);
    } catch {
      return null;
    }
  });

  const [overlayDarkness, setOverlayDarkness] = useState<number>(35);
  const [showControls, setShowControls] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PRESET_KEY, preset);
    } catch {
      // ignore
    }
  }, [preset]);

  useEffect(() => {
    try {
      if (customImage) {
        localStorage.setItem(STORAGE_BANNER_KEY, customImage);
      } else {
        localStorage.removeItem(STORAGE_BANNER_KEY);
      }
    } catch {
      // ignore
    }
  }, [customImage]);

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Safety: ensure it is an image
    if (!file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result;
      if (typeof result === 'string') {
        setCustomImage(result);
      }
    };
    reader.readAsDataURL(file);
    // Reset file input value to allow re-upload of same file
    e.target.value = '';
  };

  const handleRemoveImage = () => {
    setCustomImage(null);
  };

  // Background style presets with modern pastel gradients & geometric patterns
  const getPresetGradient = () => {
    switch (preset) {
      case 'cyber-indigo':
        return {
          gradient: 'linear-gradient(135deg, #1e1b4b 0%, #0f172a 40%, #1e293b 75%, #312e81 100%)',
          borderColor: 'rgba(99, 102, 241, 0.25)',
        };
      case 'sunset-amber':
        return {
          gradient: 'linear-gradient(135deg, #451a03 0%, #1c1917 35%, #292524 70%, #78350f 100%)',
          borderColor: 'rgba(245, 158, 11, 0.25)',
        };
      case 'pastel-aura':
      default:
        return {
          gradient: 'linear-gradient(135deg, #042f2e 0%, #0f172a 40%, #132a24 75%, #064e3b 100%)',
          borderColor: 'rgba(45, 212, 191, 0.3)',
        };
    }
  };

  const presetStyle = getPresetGradient();

  return (
    <div
      className="relative mb-6 sm:mb-8 rounded-2xl sm:rounded-3xl border overflow-hidden transition-all duration-300 shadow-md"
      style={{
        backgroundImage: customImage ? `url(${customImage})` : presetStyle.gradient,
        borderColor: presetStyle.borderColor,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Background SVG decorative elements when not custom image */}
      {!customImage && (
        <div className="absolute inset-0 pointer-events-none opacity-20 overflow-hidden" aria-hidden="true">
          <svg className="w-full h-full" viewBox="0 0 800 240" fill="none" preserveAspectRatio="none">
            <circle cx="700" cy="40" r="140" fill={preset === 'pastel-aura' ? '#2dd4bf' : preset === 'cyber-indigo' ? '#818cf8' : '#fbbf24'} />
            <circle cx="120" cy="200" r="100" fill={preset === 'pastel-aura' ? '#38bdf8' : preset === 'cyber-indigo' ? '#c084fc' : '#f43f5e'} />
            <path
              d="M-50,120 Q200,40 450,160 T850,80"
              stroke="#ffffff"
              strokeWidth="1.5"
              strokeDasharray="6 8"
              fill="none"
              opacity="0.3"
            />
          </svg>
        </div>
      )}

      {/* Darkening / legibility overlay */}
      <div
        className="absolute inset-0 transition-opacity duration-200 pointer-events-none"
        style={{
          backgroundColor: '#0f172a',
          opacity: customImage ? overlayDarkness / 100 : 0.45,
        }}
        aria-hidden="true"
      />

      {/* Content Container */}
      <div className="relative z-10 px-4 sm:px-6 py-5 sm:py-6 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        {/* Left Side: Brand, Tagline & Vault Indicator */}
        <div className="space-y-1.5 max-w-xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-md text-[11px] font-bold tracking-wider uppercase text-teal-200 border border-white/20">
              <Sparkles className="w-3 h-3 text-teal-300" />
              Creator OS Pro
            </span>
            {vaultFingerprint && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/35 backdrop-blur-md text-[11px] font-mono text-emerald-300 border border-emerald-500/30">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                AES-256 {vaultFingerprint.slice(0, 8)}
              </span>
            )}
            <span className="text-[11px] text-white/70 font-medium">
              {preset === 'pastel-aura' ? '• Tema Aura Pastel' : preset === 'cyber-indigo' ? '• Tema Cyber Indigo' : '• Tema Sunset Amber'}
              {customImage ? ' (Imagen Personalizada)' : ''}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white drop-shadow-sm font-display">
            JAMKAI Creator OS
          </h2>
          <p className="text-xs sm:text-sm text-slate-200/90 leading-relaxed font-sans line-clamp-2">
            {locale === 'en'
              ? 'Local-first AI modular operating system with encrypted AES-256 memory, dual inference and creative multi-agent studios.'
              : locale === 'zh'
              ? '具有 AES-256 加密持久记忆、双推理和创意多智能体工作室的本地优先 AI 模块化操作系统。'
              : 'Sistema operativo de IA modular local-first con memoria persistente cifrada AES-256, inferencia dual y estudios de creación integral.'}
          </p>
        </div>

        {/* Right Side: Theme Switchers, Upload Image & PWA Install */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2.5 w-full md:w-auto shrink-0">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-black/40 backdrop-blur-md border border-white/15">
            {/* Preset 1: Pastel Aura */}
            <button
              type="button"
              onClick={() => {
                setPreset('pastel-aura');
                if (customImage) setCustomImage(null);
              }}
              title="Tema Aura Pastel (Menta & Salvia)"
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1 ${
                preset === 'pastel-aura' && !customImage
                  ? 'bg-teal-500 text-slate-950 font-bold shadow-xs'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-teal-300 inline-block" />
              <span>Aura</span>
            </button>

            {/* Preset 2: Cyber Indigo */}
            <button
              type="button"
              onClick={() => {
                setPreset('cyber-indigo');
                if (customImage) setCustomImage(null);
              }}
              title="Tema Cyber Indigo (Púrpura & Cobalto)"
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1 ${
                preset === 'cyber-indigo' && !customImage
                  ? 'bg-indigo-400 text-slate-950 font-bold shadow-xs'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-indigo-300 inline-block" />
              <span>Cyber</span>
            </button>

            {/* Preset 3: Sunset Amber */}
            <button
              type="button"
              onClick={() => {
                setPreset('sunset-amber');
                if (customImage) setCustomImage(null);
              }}
              title="Tema Sunset Amber (Ámbar & Melocotón)"
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1 ${
                preset === 'sunset-amber' && !customImage
                  ? 'bg-amber-400 text-slate-950 font-bold shadow-xs'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-amber-300 inline-block" />
              <span>Sunset</span>
            </button>

            {/* Upload Custom Image Button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Subir imagen desde tu dispositivo"
              className={`p-1.5 rounded-lg text-xs transition cursor-pointer flex items-center gap-1 ${
                customImage
                  ? 'bg-emerald-400 text-slate-950 font-bold shadow-xs'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
              aria-label="Subir imagen de cabecera"
            >
              <Camera className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Subir</span>
            </button>

            {/* Hidden file input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*"
              className="hidden"
              aria-hidden="true"
            />

            {/* Remove Custom Image Button */}
            {customImage && (
              <button
                type="button"
                onClick={handleRemoveImage}
                title="Eliminar imagen personalizada"
                className="p-1.5 rounded-lg text-xs text-rose-300 hover:text-rose-100 hover:bg-rose-900/40 transition cursor-pointer"
                aria-label="Restablecer tema por defecto"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Toggle Overlay Slider */}
            {customImage && (
              <button
                type="button"
                onClick={() => setShowControls(!showControls)}
                title="Ajustar contraste"
                className="p-1.5 rounded-lg text-xs text-white/80 hover:text-white hover:bg-white/10 transition cursor-pointer"
                aria-label="Ajustar contraste de imagen"
              >
                <Sliders className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Gumroad / Monetization quick button */}
            <button
              type="button"
              onClick={onOpenMonetization}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-white text-xs font-bold hover:brightness-110 transition shadow-sm cursor-pointer whitespace-nowrap"
            >
              Monetizar
            </button>

            {/* PWA Install Button */}
            <PWAInstallButton />
          </div>
        </div>
      </div>

      {/* Optional Opacity Adjuster when custom image is present */}
      {customImage && showControls && (
        <div className="relative z-10 px-4 sm:px-6 py-2 bg-black/60 backdrop-blur-md border-t border-white/10 flex items-center justify-between text-xs text-white/90">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-3.5 h-3.5 text-teal-300" />
            <span>Opacidad de fondo</span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min="10"
              max="80"
              value={overlayDarkness}
              onChange={(e) => setOverlayDarkness(Number(e.target.value))}
              className="w-24 sm:w-36 accent-teal-400 cursor-pointer"
            />
            <span className="font-mono text-[11px] w-8">{overlayDarkness}%</span>
          </div>
        </div>
      )}
    </div>
  );
}

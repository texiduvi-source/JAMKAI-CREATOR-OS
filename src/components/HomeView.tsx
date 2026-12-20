import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  FileText,
  Mic,
  Newspaper,
  Repeat,
  ShieldCheck,
  TrendingUp,
  Youtube,
} from 'lucide-react';
import type {
  BrainMemory,
  CreditState,
  InferenceMode,
  StudioId,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import { assessTaskComplexity } from '../utils/engine';
import { HomeHeroArt } from './common/PastelIllustrations';

interface HomeViewProps {
  t: TranslationDict;
  inferenceMode: InferenceMode;
  onChangeMode: (mode: InferenceMode) => void;
  onLaunchOpenManus: (prompt: string) => void;
  onOpenStudio: (studio: StudioId) => void;
  onOpenBrain: () => void;
  memories: BrainMemory[];
  credits: CreditState;
  vaultFingerprint: string;
}

const FEATURED_STUDIOS: Array<{
  id: StudioId;
  icon: typeof FileText;
  hint: { es: string; en: string; zh: string };
}> = [
  { id: 'content', icon: FileText, hint: { es: 'Artículos, SEO, ebooks y cursos', en: 'Articles, SEO, ebooks & courses', zh: '文章、SEO、电子书与课程' } },
  { id: 'youtube', icon: Youtube, hint: { es: 'Guion, capítulos, storyboard y miniatura', en: 'Script, chapters, storyboard & thumb', zh: '脚本、章节、分镜与封面' } },
  { id: 'repurpose', icon: Repeat, hint: { es: '1 vídeo → 33 piezas omnicanal', en: '1 video → 33 omnichannel assets', zh: '1条视频拆解为33份素材' } },
  { id: 'voice', icon: Mic, hint: { es: 'Voz en off WAV 24kHz exportable', en: 'Exportable 24kHz WAV voiceover', zh: '可导出 24kHz WAV 旁白' } },
  { id: 'news', icon: Newspaper, hint: { es: 'Titular SEO, slug y artículo completo', en: 'SEO headline, slug & full article', zh: 'SEO 标题、短链与新闻稿' } },
  { id: 'trends', icon: TrendingUp, hint: { es: 'Temas virales y nichos rentables', en: 'Viral themes & profitable niches', zh: '热门趋势与高价值利基' } },
];

export function HomeView({
  t,
  inferenceMode,
  onChangeMode,
  onLaunchOpenManus,
  onOpenStudio,
  onOpenBrain,
  memories,
  credits,
  vaultFingerprint,
}: HomeViewProps) {
  const [prompt, setPrompt] = useState('');
  const [validationError, setValidationError] = useState('');

  const localeKey = t.nav.home === 'Home' ? 'en' : t.nav.home === '首页' ? 'zh' : 'es';
  const preview = prompt.trim()
    ? assessTaskComplexity(prompt, inferenceMode)
    : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim().length < 3) {
      setValidationError(t.home.promptPlaceholder);
      return;
    }
    setValidationError('');
    onLaunchOpenManus(prompt.trim());
  };

  return (
    <div className="space-y-8">
      {/* Primary Focal Anchor: Command Workspace */}
      <section className="jk-card p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <p className="text-xs font-medium text-[var(--jk-text-muted)]">
              {t.home.pillars.local} · {t.home.pillars.memory} · {t.home.pillars.cost} · {t.home.pillars.security} · {t.home.pillars.verification}
            </p>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[var(--jk-text)] leading-tight">
              {t.home.headline}
            </h1>
            <p className="text-sm sm:text-base text-[var(--jk-text-secondary)] leading-relaxed">
              {t.home.subtitle}
            </p>
          </div>
          <div className="hidden lg:flex lg:col-span-4 items-center justify-center p-3 rounded-2xl jk-surface-muted border border-[var(--jk-border-subtle)]">
            <HomeHeroArt className="w-full h-32" />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label={t.modes.activeIndicator}
              className="inline-flex items-center gap-1 p-1 rounded-xl jk-surface-muted"
            >
              <button
                type="button"
                onClick={() => onChangeMode('fast')}
                aria-pressed={inferenceMode === 'fast'}
                className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  inferenceMode === 'fast'
                    ? 'bg-[var(--jk-surface)] text-[var(--jk-text)] shadow-sm'
                    : 'text-[var(--jk-text-secondary)] hover:text-[var(--jk-text)]'
                }`}
              >
                {t.modes.fast}
              </button>
              <button
                type="button"
                onClick={() => onChangeMode('powerful')}
                aria-pressed={inferenceMode === 'powerful'}
                className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  inferenceMode === 'powerful'
                    ? 'bg-[var(--jk-surface)] text-[var(--jk-text)] shadow-sm'
                    : 'text-[var(--jk-text-secondary)] hover:text-[var(--jk-text)]'
                }`}
              >
                {t.modes.powerful}
              </button>
            </div>

            <p className="text-xs text-[var(--jk-text-muted)]">
              {t.modes.activeIndicator}:{' '}
              <strong className="font-semibold text-[var(--jk-text)]">
                {inferenceMode === 'fast' ? t.modes.fast : t.modes.powerful}
              </strong>{' '}
              · {inferenceMode === 'fast' ? t.modes.fastDesc : t.modes.powerfulDesc}
            </p>
          </div>

          <label htmlFor="home-command-input" className="sr-only">
            {t.home.promptPlaceholder}
          </label>
          <textarea
            id="home-command-input"
            rows={3}
            value={prompt}
            onChange={(e) => {
              setPrompt(e.target.value);
              if (validationError) setValidationError('');
            }}
            placeholder={t.home.promptPlaceholder}
            className="jk-input w-full rounded-2xl px-4 py-3.5 text-sm sm:text-base resize-none leading-relaxed"
          />

          {validationError && (
            <p role="alert" className="text-xs font-medium text-[var(--jk-danger)]">
              {validationError}
            </p>
          )}

          {preview?.autoDowngraded && (
            <p className="text-xs text-[var(--jk-warn)]">
              {t.modes.autoDowngraded}
            </p>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs text-[var(--jk-text-muted)]">
              {t.home.cycleNote}
            </span>
            <button
              type="submit"
              className="jk-btn-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
            >
              <span>{t.home.launchTask}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </form>

        {/* Quiet starter prompts */}
        <div className="mt-6 pt-5 border-t border-[var(--jk-border-subtle)] flex flex-col sm:flex-row gap-2.5 flex-wrap">
          {t.home.templates.map((tpl) => (
            <button
              key={tpl}
              type="button"
              onClick={() => {
                setPrompt(tpl);
                setValidationError('');
              }}
              className="text-left text-xs text-[var(--jk-text-secondary)] hover:text-[var(--jk-text)] jk-surface-muted px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
            >
              {tpl}
            </button>
          ))}
        </div>
      </section>

      {/* Clean 4-Column Metric Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="jk-card p-5">
          <p className="text-xs text-[var(--jk-text-muted)]">{t.home.creditsBalance}</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-[var(--jk-text)]">
            {credits.balance.toLocaleString()}
          </p>
        </div>
        <div className="jk-card p-5">
          <p className="text-xs text-[var(--jk-text-muted)]">{t.home.creditsSaved}</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-[var(--jk-success)]">
            +{credits.totalSavedByBrain.toLocaleString()}
          </p>
        </div>
        <div className="jk-card p-5">
          <p className="text-xs text-[var(--jk-text-muted)]">{t.home.brainEntries}</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-[var(--jk-text)]">
            {memories.length}
          </p>
        </div>
        <div className="jk-card p-5">
          <p className="text-xs text-[var(--jk-text-muted)]">{t.home.encryptionLabel}</p>
          <p className="mt-1.5 text-sm font-mono tabular-nums text-[var(--jk-text)] truncate flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[var(--jk-success)] shrink-0" aria-hidden="true" />
            <span className="truncate">{vaultFingerprint || 'AES-256'}</span>
          </p>
        </div>
      </section>

      {/* Two-Column Balanced Lower Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[var(--jk-text)]">
              {t.home.quickStudiosTitle}
            </h2>
            <button
              type="button"
              onClick={() => onOpenStudio('content')}
              className="text-xs font-medium text-[var(--jk-accent)] hover:underline cursor-pointer"
            >
              {t.actions.openStudio}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {FEATURED_STUDIOS.map(({ id, icon: Icon, hint }) => (
              <button
                key={id}
                type="button"
                onClick={() => onOpenStudio(id)}
                className="jk-card p-4 text-left hover:border-[var(--jk-accent)] flex items-start gap-3.5 cursor-pointer group min-h-[76px]"
              >
                <span className="w-10 h-10 rounded-xl jk-surface-muted flex items-center justify-center shrink-0 text-[var(--jk-accent)]">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-[var(--jk-text)] group-hover:text-[var(--jk-accent)] transition-colors">
                    {t.studios.names[id]}
                  </span>
                  <span className="block text-xs text-[var(--jk-text-muted)] mt-0.5 leading-snug">
                    {hint[localeKey]}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 jk-card p-5 sm:p-6">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--jk-border-subtle)]">
            <h2 className="text-lg font-bold text-[var(--jk-text)] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[var(--jk-accent)]" aria-hidden="true" />
              <span>{t.home.recentBrainTitle}</span>
            </h2>
            <button
              type="button"
              onClick={onOpenBrain}
              className="text-xs font-medium text-[var(--jk-accent)] hover:underline cursor-pointer whitespace-nowrap"
            >
              {t.home.viewAllBrain}
            </button>
          </div>

          <ul className="divide-y divide-[var(--jk-border-subtle)]">
            {memories.slice(0, 4).map((mem) => (
              <li key={mem.id} className="py-3.5 first:pt-4 last:pb-0">
                <p className="text-sm font-semibold text-[var(--jk-text)] leading-snug">
                  {mem.title}
                </p>
                <p className="text-xs text-[var(--jk-text-secondary)] mt-1 line-clamp-2 leading-relaxed">
                  {mem.content}
                </p>
                <p className="text-xs text-[var(--jk-text-muted)] mt-1.5">
                  {t.brain.layers[mem.layer]} · {t.brain.kinds[mem.kind]} · {mem.encrypted ? 'AES-256' : 'Plain'}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

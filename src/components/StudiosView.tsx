import { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookmarkPlus,
  Check,
  Copy,
  Download,
  Loader2,
  Trash2,
  Volume2,
} from 'lucide-react';
import type {
  AppSettings,
  BrainMemory,
  SavedContentItem,
  StudioId,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import { assessTaskComplexity, searchBrainSemantic } from '../utils/engine';
import { StudiosArt } from './common/PastelIllustrations';

interface StudiosViewProps {
  t: TranslationDict;
  settings: AppSettings;
  activeStudio: StudioId;
  onSelectStudio: (studio: StudioId) => void;
  memories: BrainMemory[];
  savedContent: SavedContentItem[];
  onSaveContent: (item: SavedContentItem) => void;
  onDeleteContent: (id: string) => void;
  onSaveToBrain: (title: string, content: string, tags: string[]) => void;
  onConsumeCredits: (used: number, saved: number) => void;
  onLog: (level: 'info' | 'warn' | 'error' | 'security', module: string, message: string) => void;
}

const STUDIO_IDS: StudioId[] = [
  'content',
  'news',
  'social',
  'youtube',
  'voice',
  'image',
  'video',
  'repurpose',
  'trends',
  'conflicts',
];

const SUB_FORMATS: Partial<Record<StudioId, string[]>> = {
  content: ['Article', 'Blog SEO', 'Newsletter', 'Campaign', 'Ebook outline', 'Course module', 'Infographic map'],
  social: ['All 7 platforms', 'TikTok + Reels', 'LinkedIn + X thread', '7-day editorial calendar'],
  youtube: ['Full blueprint (Script + Storyboard)', 'Short / Vertical 60s', 'Documentary deep dive'],
  video: ['Full pipeline + Timeline', 'Product launch 90s', 'Educational explainer'],
  repurpose: ['1 YouTube → 33 assets (Full pack)', '1 Article → Social pack'],
};

const SVG_PALETTES = [
  { id: 'cobalt', name: 'Cobalt', bg1: '#0f172a', bg2: '#1e3a8a', accent: '#60a5fa', text: '#f8fafc' },
  { id: 'sage', name: 'Sage Pastel', bg1: '#132a24', bg2: '#0f766e', accent: '#5eead4', text: '#f0fdfa' },
  { id: 'ivory', name: 'Editorial Light', bg1: '#f8fafc', bg2: '#e2e8f0', accent: '#2563eb', text: '#0f172a' },
  { id: 'indigo', name: 'Midnight', bg1: '#090d1a', bg2: '#312e81', accent: '#a5b4fc', text: '#f1f5fd' },
];

const ASPECT_DIMS: Record<string, { w: number; h: number; label: string }> = {
  '16:9': { w: 1280, h: 720, label: '16:9 YouTube / Banner' },
  '1:1': { w: 1080, h: 1080, label: '1:1 Social Post' },
  '4:3': { w: 1200, h: 900, label: '4:3 Editorial Card' },
  '9:16': { w: 720, h: 1280, label: '9:16 Reel / Short' },
};

function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function StudiosView({
  t,
  settings,
  activeStudio,
  onSelectStudio,
  memories,
  savedContent,
  onSaveContent,
  onDeleteContent,
  onSaveToBrain,
  onConsumeCredits,
  onLog,
}: StudiosViewProps) {
  const [topic, setTopic] = useState('');
  const [audience, setAudience] = useState('');
  const [subFormat, setSubFormat] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [output, setOutput] = useState<SavedContentItem | null>(null);
  const [copied, setCopied] = useState(false);

  // Voice Studio state
  const [voiceScript, setVoiceScript] = useState('');
  const [voiceName, setVoiceName] = useState('Kore');
  const [voiceStyle, setVoiceStyle] = useState('Clear, calm, engaging narrator');
  const [audioBase64, setAudioBase64] = useState<string | null>(null);

  // Image Studio SVG Composer state
  const [svgHeadline, setSvgHeadline] = useState('JAMKAI Local-First AI');
  const [svgKicker, setSvgKicker] = useState('CREATOR OS · SNAPDRAGON ELITE');
  const [svgAspect, setSvgAspect] = useState('16:9');
  const [svgPaletteId, setSvgPaletteId] = useState('cobalt');

  const voiceTimeline = useMemo(() => {
    const sentences = voiceScript
      .split(/(?<=[.!?。！？])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    let cursor = 0;
    return sentences.map((line, idx) => {
      const words = line.split(/\s+/).length;
      const dur = Math.max(2, Math.round(words / 2.4));
      const start = cursor;
      cursor += dur;
      const fmt = (sec: number) =>
        `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
      return { id: idx + 1, range: `${fmt(start)} – ${fmt(cursor)}`, line };
    });
  }, [voiceScript]);

  const svgMarkup = useMemo(() => {
    const dim = ASPECT_DIMS[svgAspect] ?? ASPECT_DIMS['16:9'];
    const pal = SVG_PALETTES.find((p) => p.id === svgPaletteId) ?? SVG_PALETTES[0];
    const headlineSize = dim.w > dim.h ? 68 : 54;
    const words = svgHeadline.trim().split(/\s+/);
    const lines: string[] = [];
    let current = '';
    for (const w of words) {
      if ((current + ' ' + w).trim().length > (dim.w > dim.h ? 22 : 16)) {
        if (current) lines.push(current);
        current = w;
      } else {
        current = (current + ' ' + w).trim();
      }
    }
    if (current) lines.push(current);

    const startY = dim.h * 0.48 - ((lines.length - 1) * (headlineSize * 1.18)) / 2;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim.w} ${dim.h}" width="${dim.w}" height="${dim.h}">
  <defs>
    <linearGradient id="jkBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${pal.bg1}" />
      <stop offset="100%" stop-color="${pal.bg2}" />
    </linearGradient>
  </defs>
  <rect width="${dim.w}" height="${dim.h}" fill="url(#jkBg)" />
  <circle cx="${dim.w * 0.86}" cy="${dim.h * 0.18}" r="${Math.min(dim.w, dim.h) * 0.28}" fill="${pal.accent}" opacity="0.14" />
  <rect x="${dim.w * 0.08}" y="${dim.h * 0.14}" width="64" height="6" rx="3" fill="${pal.accent}" />
  <text x="${dim.w * 0.08}" y="${dim.h * 0.23}" font-family="Plus Jakarta Sans, sans-serif" font-size="24" font-weight="600" fill="${pal.accent}" letter-spacing="1.5">${escapeXml(svgKicker)}</text>
  ${lines
    .map(
      (ln, i) =>
        `<text x="${dim.w * 0.08}" y="${Math.round(startY + i * headlineSize * 1.2)}" font-family="Plus Jakarta Sans, sans-serif" font-size="${headlineSize}" font-weight="800" fill="${pal.text}">${escapeXml(ln)}</text>`
    )
    .join('\n  ')}
  <text x="${dim.w * 0.08}" y="${dim.h * 0.88}" font-family="DM Sans, sans-serif" font-size="22" fill="${pal.text}" opacity="0.72">JAMKAI Creator OS</text>
</svg>`;
  }, [svgAspect, svgHeadline, svgKicker, svgPaletteId]);

  const handleGenerateText = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = topic.trim();
    if (trimmed.length < 3) {
      setErrorMsg(t.studios.topicPlaceholder);
      return;
    }

    setErrorMsg('');
    setLoading(true);
    const hits = searchBrainSemantic(memories, trimmed).slice(0, 4);
    const { effectiveMode } = assessTaskComplexity(trimmed, settings.inferenceMode);

    try {
      const res = await fetch('/api/ai/studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studio: activeStudio,
          topic: trimmed,
          audience: audience.trim(),
          format: subFormat || SUB_FORMATS[activeStudio]?.[0] || '',
          effectiveMode,
          locale: settings.locale,
          brainContext: hits.map((h) => ({
            title: h.memory.title,
            content: h.memory.content,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

      const item: SavedContentItem = {
        id: `cnt-${Date.now()}`,
        studio: activeStudio,
        title: data.title || trimmed.slice(0, 60),
        summary: data.summary || '',
        body: data.body || '',
        mode: effectiveMode,
        modelUsed: data.modelUsed,
        createdAt: new Date().toISOString(),
        language: settings.locale,
      };

      setOutput(item);
      onSaveContent(item);
      onConsumeCredits(effectiveMode === 'fast' ? 1 : 3, hits.length > 0 ? 2 : 1);
      onLog('info', `Studio:${activeStudio}`, `Generated "${item.title}" via ${data.modelUsed}.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMsg(msg);
      onLog('error', `Studio:${activeStudio}`, msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateVoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (voiceScript.trim().length < 3) {
      setErrorMsg(t.studios.voice.scriptLabel);
      return;
    }
    setErrorMsg('');
    setLoading(true);
    setAudioBase64(null);
    try {
      const res = await fetch('/api/ai/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: voiceScript.trim(),
          voiceName,
          style: voiceStyle,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setAudioBase64(data.base64Audio);
      onConsumeCredits(2, 1);
      onLog('info', 'Studio:voice', `Synthesized WAV audio via ${data.modelUsed} (${voiceName}).`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMsg(msg);
      onLog('error', 'Studio:voice', msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadWav = () => {
    if (!audioBase64) return;
    const bin = atob(audioBase64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    downloadBlob(`jamkai-voice-${Date.now()}.wav`, new Blob([bytes], { type: 'audio/wav' }));
  };

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--jk-text)]">
          {t.studios.title}
        </h1>
        <p className="text-sm text-[var(--jk-text-secondary)] max-w-3xl">
          {t.studios.subtitle}
        </p>
      </header>

      {/* Pastel Studio Showcase */}
      <div className="jk-card p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 bg-gradient-to-r from-teal-500/5 via-sky-500/5 to-purple-500/5">
        <div className="space-y-1 max-w-lg">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--jk-accent)]">
            Estudios de Creación Especializados
          </span>
          <p className="text-xs text-[var(--jk-text-secondary)] leading-relaxed">
            10 suites modulares para artículos, vídeo, redes, audio WAV 24kHz y gráficos vectoriales con cero dependencias externas.
          </p>
        </div>
        <div className="hidden sm:block w-48 shrink-0">
          <StudiosArt className="w-full h-20" />
        </div>
      </div>

      {/* Studio Switcher */}
      <div
        role="tablist"
        aria-label={t.studios.title}
        className="flex items-center gap-1.5 overflow-x-auto pb-1"
      >
        {STUDIO_IDS.map((id) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={activeStudio === id}
            onClick={() => {
              onSelectStudio(id);
              setErrorMsg('');
              setSubFormat(SUB_FORMATS[id]?.[0] ?? '');
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[38px] ${
              activeStudio === id
                ? 'jk-btn-primary'
                : 'jk-surface-muted text-[var(--jk-text-secondary)] hover:text-[var(--jk-text)]'
            }`}
          >
            {t.studios.names[id]}
          </button>
        ))}
      </div>

      {/* VOICE STUDIO */}
      {activeStudio === 'voice' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleGenerateVoice} className="lg:col-span-7 jk-card p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[var(--jk-text)]">
                {t.studios.names.voice}
              </h2>
              <span className="text-xs text-[var(--jk-success)]">{t.status.verified}</span>
            </div>
            <p className="text-xs text-[var(--jk-text-muted)]">{t.studios.voice.note}</p>

            <div className="space-y-1">
              <label htmlFor="voice-script" className="block text-xs font-semibold text-[var(--jk-text-secondary)]">
                {t.studios.voice.scriptLabel}
              </label>
              <textarea
                id="voice-script"
                rows={5}
                value={voiceScript}
                onChange={(e) => setVoiceScript(e.target.value)}
                placeholder="Bienvenidos a JAMKAI Creator OS. Hoy exploramos cómo ejecutar modelos locales en Snapdragon Elite."
                className="jk-input w-full rounded-2xl px-4 py-3 text-sm resize-y"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="voice-name" className="block text-xs font-semibold text-[var(--jk-text-secondary)]">
                  {t.studios.voice.voiceLabel}
                </label>
                <select
                  id="voice-name"
                  value={voiceName}
                  onChange={(e) => setVoiceName(e.target.value)}
                  className="jk-input w-full rounded-xl px-3 py-2.5 text-sm"
                >
                  {['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'].map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label htmlFor="voice-style" className="block text-xs font-semibold text-[var(--jk-text-secondary)]">
                  {t.studios.voice.styleLabel}
                </label>
                <input
                  id="voice-style"
                  type="text"
                  value={voiceStyle}
                  onChange={(e) => setVoiceStyle(e.target.value)}
                  className="jk-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            {errorMsg && (
              <div role="alert" className="flex items-start gap-2 text-xs text-[var(--jk-danger)]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="jk-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60 cursor-pointer min-h-[44px]"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{loading ? t.studios.generating : t.studios.voice.generateAudio}</span>
            </button>

            {audioBase64 && (
              <div className="pt-4 border-t border-[var(--jk-border-subtle)] space-y-3">
                <audio
                  controls
                  className="w-full"
                  src={`data:audio/wav;base64,${audioBase64}`}
                />
                <button
                  type="button"
                  onClick={handleDownloadWav}
                  className="jk-btn-secondary inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>{t.actions.exportWav}</span>
                </button>
              </div>
            )}
          </form>

          <section className="lg:col-span-5 jk-card p-6 space-y-3">
            <h3 className="text-sm font-bold text-[var(--jk-text)]">
              {t.studios.voice.timelineTitle}
            </h3>
            {voiceTimeline.length === 0 ? (
              <p className="text-xs text-[var(--jk-text-muted)]">
                {t.studios.voice.scriptLabel}
              </p>
            ) : (
              <ol className="divide-y divide-[var(--jk-border-subtle)] text-xs">
                {voiceTimeline.map((seg) => (
                  <li key={seg.id} className="py-2.5 flex items-start gap-3">
                    <span className="font-mono tabular-nums text-[var(--jk-accent)] shrink-0">
                      {seg.range}
                    </span>
                    <span className="text-[var(--jk-text-secondary)]">{seg.line}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      )}

      {/* IMAGE STUDIO */}
      {activeStudio === 'image' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section className="lg:col-span-5 jk-card p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[var(--jk-text)]">
                  {t.studios.image.composerTitle}
                </h2>
                <span className="text-xs text-[var(--jk-success)]">{t.status.verified}</span>
              </div>
              <p className="text-xs text-[var(--jk-text-muted)] leading-relaxed">
                {t.studios.image.externalNote}
              </p>

              <div className="space-y-1">
                <label htmlFor="svg-kicker" className="block text-xs font-semibold text-[var(--jk-text-secondary)]">
                  {t.studios.image.kickerLabel}
                </label>
                <input
                  id="svg-kicker"
                  type="text"
                  value={svgKicker}
                  onChange={(e) => setSvgKicker(e.target.value)}
                  className="jk-input w-full rounded-xl px-3.5 py-2 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="svg-headline" className="block text-xs font-semibold text-[var(--jk-text-secondary)]">
                  {t.studios.image.headlineLabel}
                </label>
                <input
                  id="svg-headline"
                  type="text"
                  value={svgHeadline}
                  onChange={(e) => setSvgHeadline(e.target.value)}
                  className="jk-input w-full rounded-xl px-3.5 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="svg-aspect" className="block text-xs font-semibold text-[var(--jk-text-secondary)]">
                    {t.studios.image.aspectLabel}
                  </label>
                  <select
                    id="svg-aspect"
                    value={svgAspect}
                    onChange={(e) => setSvgAspect(e.target.value)}
                    className="jk-input w-full rounded-xl px-3 py-2 text-xs"
                  >
                    {Object.entries(ASPECT_DIMS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label htmlFor="svg-palette" className="block text-xs font-semibold text-[var(--jk-text-secondary)]">
                    {t.studios.image.paletteLabel}
                  </label>
                  <select
                    id="svg-palette"
                    value={svgPaletteId}
                    onChange={(e) => setSvgPaletteId(e.target.value)}
                    className="jk-input w-full rounded-xl px-3 py-2 text-xs"
                  >
                    {SVG_PALETTES.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  downloadBlob(
                    `jamkai-visual-${svgAspect.replace(':', 'x')}.svg`,
                    new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' })
                  )
                }
                className="jk-btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{t.actions.exportSvg}</span>
              </button>
            </section>

            <section className="lg:col-span-7 jk-card p-6 flex items-center justify-center">
              <img
                src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`}
                alt={svgHeadline}
                className="w-full max-h-[420px] object-contain rounded-xl border border-[var(--jk-border-subtle)]"
              />
            </section>
          </div>

          <form onSubmit={handleGenerateText} className="jk-card p-6 space-y-4">
            <h3 className="text-sm font-bold text-[var(--jk-text)]">
              {t.studios.image.aiPromptBtn}
            </h3>
            <div className="flex flex-col sm:flex-row gap-3">
              <label htmlFor="img-prompt-topic" className="sr-only">
                {t.studios.topicPlaceholder}
              </label>
              <input
                id="img-prompt-topic"
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder={t.studios.topicPlaceholder}
                className="jk-input flex-1 rounded-xl px-4 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={loading}
                className="jk-btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                {loading ? t.studios.generating : t.studios.generate}
              </button>
            </div>
            {errorMsg && (
              <p role="alert" className="text-xs text-[var(--jk-danger)]">
                {errorMsg}
              </p>
            )}
          </form>
        </div>
      )}

      {/* ALL TEXT / STRUCTURED STUDIOS */}
      {activeStudio !== 'voice' && activeStudio !== 'image' && (
        <form onSubmit={handleGenerateText} className="jk-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[var(--jk-text)]">
              {t.studios.names[activeStudio]}
            </h2>
            <span className="text-xs text-[var(--jk-text-muted)]">
              {t.status.verified} · {settings.inferenceMode === 'fast' ? t.modes.fast : t.modes.powerful}
            </span>
          </div>

          {SUB_FORMATS[activeStudio] && (
            <div className="flex flex-wrap gap-1.5">
              {SUB_FORMATS[activeStudio]!.map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setSubFormat(fmt)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    (subFormat || SUB_FORMATS[activeStudio]![0]) === fmt
                      ? 'bg-[var(--jk-accent-soft)] text-[var(--jk-accent)] font-semibold'
                      : 'jk-surface-muted text-[var(--jk-text-secondary)]'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          )}

          <label htmlFor="studio-topic" className="sr-only">
            {t.studios.topicPlaceholder}
          </label>
          <textarea
            id="studio-topic"
            rows={4}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={t.studios.topicPlaceholder}
            className="jk-input w-full rounded-2xl px-4 py-3 text-sm resize-y leading-relaxed"
          />

          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <label htmlFor="studio-audience" className="sr-only">
              {t.studios.audiencePlaceholder}
            </label>
            <input
              id="studio-audience"
              type="text"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder={t.studios.audiencePlaceholder}
              className="jk-input flex-1 rounded-xl px-4 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="jk-btn-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap cursor-pointer disabled:opacity-60 min-h-[44px]"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>{loading ? t.studios.generating : t.studios.generate}</span>
            </button>
          </div>

          {errorMsg && (
            <div role="alert" className="flex items-start gap-2 text-xs text-[var(--jk-danger)]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}
        </form>
      )}

      {/* ACTIVE GENERATED OUTPUT */}
      {output && activeStudio !== 'voice' && (
        <section className="jk-card p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--jk-border-subtle)]">
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-[var(--jk-text)]">{output.title}</h3>
              <p className="text-xs text-[var(--jk-text-muted)] font-mono tabular-nums mt-0.5">
                {t.studios.names[output.studio]} · {output.modelUsed} · {output.mode}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy(output.body)}
                className="jk-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? t.actions.copied : t.actions.copy}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadBlob(
                    `jamkai-${output.studio}-${output.id}.md`,
                    new Blob([`# ${output.title}\n\n${output.body}`], {
                      type: 'text/markdown;charset=utf-8',
                    })
                  )
                }
                className="jk-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.actions.exportMd}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onSaveToBrain(
                    output.title,
                    output.summary || output.body.slice(0, 400),
                    ['studio', output.studio]
                  )
                }
                className="jk-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
              >
                <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.actions.saveToBrain}</span>
              </button>
            </div>
          </div>

          {output.summary && (
            <p className="text-sm font-medium text-[var(--jk-text-secondary)]">
              {output.summary}
            </p>
          )}
          <pre className="text-sm text-[var(--jk-text)] whitespace-pre-wrap font-sans leading-relaxed">
            {output.body}
          </pre>
        </section>
      )}

      {/* SAVED CONTENT LIBRARY */}
      {savedContent.length > 0 && (
        <section className="jk-card p-6 space-y-3">
          <h3 className="text-sm font-bold text-[var(--jk-text)]">
            {t.studios.savedLibrary} ({savedContent.length})
          </h3>
          <ul className="divide-y divide-[var(--jk-border-subtle)]">
            {savedContent.slice(0, 8).map((item) => (
              <li key={item.id} className="py-3 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => {
                    onSelectStudio(item.studio);
                    setOutput(item);
                  }}
                  className="text-left min-w-0 flex-1 cursor-pointer group"
                >
                  <span className="block text-sm font-semibold text-[var(--jk-text)] group-hover:text-[var(--jk-accent)] truncate">
                    {item.title}
                  </span>
                  <span className="block text-xs text-[var(--jk-text-muted)] font-mono tabular-nums">
                    {t.studios.names[item.studio]} · {item.modelUsed} · {item.createdAt.slice(0, 10)}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteContent(item.id)}
                  aria-label={`${t.actions.delete} '${item.title}'`}
                  className="p-2 rounded-lg text-[var(--jk-text-muted)] hover:text-[var(--jk-danger)] cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

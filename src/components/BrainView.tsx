import { useMemo, useState } from 'react';
import { Link2, Plus, Search, ShieldCheck, Trash2 } from 'lucide-react';
import type { BrainLayer, BrainMemory, BrainRecordKind } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { findRelatedMemories, searchBrainSemantic } from '../utils/engine';
import { verifyAes256RoundTrip } from '../utils/crypto';
import { BrainVaultArt } from './common/PastelIllustrations';

interface BrainViewProps {
  t: TranslationDict;
  memories: BrainMemory[];
  onAddMemory: (item: {
    layer: BrainLayer;
    kind: BrainRecordKind;
    title: string;
    content: string;
    tags: string[];
    source: string;
  }) => void;
  onDeleteMemory: (id: string) => void;
  vaultFingerprint: string;
  onLog: (level: 'info' | 'warn' | 'error' | 'security', module: string, message: string) => void;
}

const LAYERS: Array<BrainLayer | 'all'> = ['all', 'user', 'project', 'app', 'global'];
const KINDS: BrainRecordKind[] = [
  'objective',
  'decision',
  'error',
  'solution',
  'improvement',
  'risk',
  'metric',
  'note',
];

export function BrainView({
  t,
  memories,
  onAddMemory,
  onDeleteMemory,
  vaultFingerprint,
  onLog,
}: BrainViewProps) {
  const [query, setQuery] = useState('');
  const [layerFilter, setLayerFilter] = useState<BrainLayer | 'all'>('all');
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');
  const [layer, setLayer] = useState<BrainLayer>('project');
  const [kind, setKind] = useState<BrainRecordKind>('decision');
  const [formError, setFormError] = useState('');
  const [verifyMsg, setVerifyMsg] = useState('');

  const results = useMemo(
    () => searchBrainSemantic(memories, query, layerFilter),
    [memories, query, layerFilter]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2 || content.trim().length < 4) {
      setFormError(`${t.brain.fieldTitle} & ${t.brain.fieldContent}`);
      return;
    }
    const tags = tagsRaw
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    onAddMemory({
      layer,
      kind,
      title: title.trim(),
      content: content.trim(),
      tags: tags.length > 0 ? tags : [layer, kind],
      source: 'Manual',
    });
    setTitle('');
    setContent('');
    setTagsRaw('');
    setFormError('');
    setShowForm(false);
  };

  const handleVerifyCrypto = async () => {
    try {
      const check = await verifyAes256RoundTrip();
      const msg = check.verified
        ? `AES-256-GCM OK (${check.latencyMs} ms · ${check.fingerprint})`
        : 'AES-256-GCM check failed';
      setVerifyMsg(msg);
      onLog('security', 'BrainVault', msg);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setVerifyMsg(msg);
      onLog('error', 'BrainVault', msg);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--jk-text)]">
            {t.brain.title}
          </h1>
          <p className="text-sm text-[var(--jk-text-secondary)] max-w-2xl">
            {t.brain.subtitle}
          </p>
          <p className="text-xs text-[var(--jk-text-muted)] font-mono tabular-nums flex items-center gap-1.5 pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[var(--jk-success)]" aria-hidden="true" />
            <span>
              {t.status.verified} · {t.brain.encryptedNote} · {vaultFingerprint || 'WebCrypto'}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleVerifyCrypto}
            className="jk-btn-secondary px-3.5 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer min-h-[42px]"
          >
            {t.actions.verifyNow}
          </button>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="jk-btn-primary inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer min-h-[42px]"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{t.actions.newMemory}</span>
          </button>
        </div>
      </header>

      {/* Pastel Brain Security & Multi-layer Vault Showcase */}
      <div className="jk-card p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 bg-gradient-to-r from-teal-500/5 via-emerald-500/5 to-indigo-500/5">
        <div className="space-y-1.5 max-w-lg">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--jk-accent)]">
            Bóveda Cifrada Local de 4 Capas
          </span>
          <p className="text-xs text-[var(--jk-text-secondary)] leading-relaxed">
            Arquitectura Zero-Trust con Web Crypto API nativa (AES-256-GCM). Tus memorias, decisiones y contexto nunca salen de tu dispositivo sin cifrar.
          </p>
        </div>
        <div className="hidden sm:block w-48 shrink-0">
          <BrainVaultArt className="w-full h-20" />
        </div>
      </div>

      {verifyMsg && (
        <p className="text-xs font-mono text-[var(--jk-success)]">{verifyMsg}</p>
      )}

      {showForm && (
        <form onSubmit={handleCreate} className="jk-card p-6 space-y-4">
          <h2 className="text-base font-bold text-[var(--jk-text)]">
            {t.brain.formTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="brain-layer" className="block text-xs font-medium text-[var(--jk-text-secondary)]">
                {t.brain.fieldLayer}
              </label>
              <select
                id="brain-layer"
                value={layer}
                onChange={(e) => setLayer(e.target.value as BrainLayer)}
                className="jk-input w-full rounded-xl px-3 py-2.5 text-sm"
              >
                {(['user', 'project', 'app', 'global'] as const).map((l) => (
                  <option key={l} value={l}>
                    {t.brain.layers[l]}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="brain-kind" className="block text-xs font-medium text-[var(--jk-text-secondary)]">
                {t.brain.fieldKind}
              </label>
              <select
                id="brain-kind"
                value={kind}
                onChange={(e) => setKind(e.target.value as BrainRecordKind)}
                className="jk-input w-full rounded-xl px-3 py-2.5 text-sm"
              >
                {KINDS.map((k) => (
                  <option key={k} value={k}>
                    {t.brain.kinds[k]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="brain-title" className="block text-xs font-medium text-[var(--jk-text-secondary)]">
              {t.brain.fieldTitle}
            </label>
            <input
              id="brain-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="jk-input w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="brain-content" className="block text-xs font-medium text-[var(--jk-text-secondary)]">
              {t.brain.fieldContent}
            </label>
            <textarea
              id="brain-content"
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="jk-input w-full rounded-xl px-3.5 py-2.5 text-sm resize-y"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="brain-tags" className="block text-xs font-medium text-[var(--jk-text-secondary)]">
              {t.brain.fieldTags}
            </label>
            <input
              id="brain-tags"
              type="text"
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              placeholder="android, seguridad, hong-kong"
              className="jk-input w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          {formError && (
            <p role="alert" className="text-xs text-[var(--jk-danger)]">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="jk-btn-secondary px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            >
              {t.actions.cancel}
            </button>
            <button
              type="submit"
              className="jk-btn-primary px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            >
              {t.actions.save}
            </button>
          </div>
        </form>
      )}

      {/* Search & Layer Segmented Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-xl">
          <Search
            className="w-4 h-4 text-[var(--jk-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <label htmlFor="brain-search" className="sr-only">
            {t.brain.searchPlaceholder}
          </label>
          <input
            id="brain-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.brain.searchPlaceholder}
            className="jk-input w-full rounded-xl pl-10 pr-4 py-2.5 text-sm"
          />
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl jk-surface-muted overflow-x-auto max-w-full">
          {LAYERS.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLayerFilter(l)}
              aria-pressed={layerFilter === l}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                layerFilter === l
                  ? 'bg-[var(--jk-surface)] text-[var(--jk-text)] shadow-sm'
                  : 'text-[var(--jk-text-secondary)] hover:text-[var(--jk-text)]'
              }`}
            >
              {l === 'all' ? t.brain.allLayers : t.brain.layers[l]}
            </button>
          ))}
        </div>
      </div>

      {/* Results List */}
      {results.length === 0 ? (
        <div className="jk-card p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-[var(--jk-text)]">
            {t.brain.emptyTitle}
          </p>
          <p className="text-xs text-[var(--jk-text-muted)]">{t.brain.emptyDesc}</p>
        </div>
      ) : (
        <div className="jk-card divide-y divide-[var(--jk-border-subtle)]">
          {results.map(({ memory, score }) => {
            const related = findRelatedMemories(memory, memories, 2);
            return (
              <article key={memory.id} className="p-5 sm:p-6 space-y-2">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-[var(--jk-text)]">
                      {memory.title}
                    </h3>
                    <p className="text-xs text-[var(--jk-text-muted)] mt-0.5">
                      {t.brain.layers[memory.layer]} · {t.brain.kinds[memory.kind]} · {memory.source} ·{' '}
                      <span className="font-mono tabular-nums">
                        {memory.updatedAt.slice(0, 10)}
                      </span>
                      {query.trim() && (
                        <>
                          {' '}
                          · <span className="font-mono tabular-nums text-[var(--jk-accent)]">{Math.round(score * 100)}%</span>
                        </>
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteMemory(memory.id)}
                    aria-label={`${t.actions.delete} '${memory.title}'`}
                    className="p-2 rounded-lg text-[var(--jk-text-muted)] hover:text-[var(--jk-danger)] hover:bg-[var(--jk-surface-muted)] cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="text-sm text-[var(--jk-text-secondary)] leading-relaxed">
                  {memory.content}
                </p>

                <p className="text-xs text-[var(--jk-text-muted)] font-mono">
                  {memory.tags.join(' · ')}
                </p>

                {related.length > 0 && (
                  <p className="text-xs text-[var(--jk-text-muted)] flex flex-wrap items-center gap-1.5 pt-1">
                    <Link2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{t.brain.relatedTitle}:</span>
                    {related.map((rel, idx) => (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => setQuery(rel.tags[0] ?? rel.title)}
                        className="text-[var(--jk-accent)] hover:underline cursor-pointer"
                      >
                        {rel.title}
                        {idx < related.length - 1 ? ',' : ''}
                      </button>
                    ))}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

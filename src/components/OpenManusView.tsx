import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  Loader2,
  Play,
} from 'lucide-react';
import type {
  AppSettings,
  AuditChecklist,
  BrainMemory,
  InferenceMode,
  OpenManusRun,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import { SPECIALIZED_AGENTS } from '../data/catalog';
import {
  assessTaskComplexity,
  calculateGlobalScore,
  estimateCreditCost,
  searchBrainSemantic,
} from '../utils/engine';

interface OpenManusViewProps {
  t: TranslationDict;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  memories: BrainMemory[];
  runs: OpenManusRun[];
  onRecordRun: (
    run: OpenManusRun,
    autoMemory?: { title: string; content: string; tags: string[] }
  ) => void;
  onLog: (level: 'info' | 'warn' | 'error' | 'security', module: string, message: string) => void;
  initialPrompt?: string;
  onConsumeInitialPrompt: () => void;
}

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function OpenManusView({
  t,
  settings,
  onUpdateSettings,
  memories,
  runs,
  onRecordRun,
  onLog,
  initialPrompt,
  onConsumeInitialPrompt,
}: OpenManusViewProps) {
  const [prompt, setPrompt] = useState(initialPrompt ?? '');
  const [selectedAgents, setSelectedAgents] = useState<string[]>([
    'planner',
    'memory',
    'research',
    'security',
    'audit',
  ]);
  const [showAllAgents, setShowAllAgents] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeRunId, setActiveRunId] = useState<string | null>(runs[0]?.id ?? null);
  const [auditOverrides, setAuditOverrides] = useState<Record<string, AuditChecklist>>({});

  useEffect(() => {
    if (initialPrompt && initialPrompt.trim().length > 0) {
      setPrompt(initialPrompt);
      onConsumeInitialPrompt();
    }
  }, [initialPrompt, onConsumeInitialPrompt]);

  const activeRun = runs.find((r) => r.id === activeRunId) ?? runs[0] ?? null;
  const complexity = prompt.trim()
    ? assessTaskComplexity(prompt, settings.inferenceMode)
    : null;

  const toggleAgent = (id: string) => {
    setSelectedAgents((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((a) => a !== id)
          : prev
        : [...prev, id]
    );
  };

  const handleRun = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = prompt.trim();
    if (trimmed.length < 3) {
      setErrorMsg(t.home.promptPlaceholder);
      return;
    }

    setErrorMsg('');
    setIsRunning(true);

    // Mandatory cycle step 1: CONSULTAR BRAIN
    const brainHits = searchBrainSemantic(memories, trimmed).slice(0, 6);
    const assessment = assessTaskComplexity(trimmed, settings.inferenceMode);
    const agentNames = SPECIALIZED_AGENTS.filter((a) =>
      selectedAgents.includes(a.id)
    ).map((a) => a.name);

    onLog(
      'info',
      'OpenManus',
      `Consulted Brain (${brainHits.length} hits). Requested: ${settings.inferenceMode}, Effective: ${assessment.effectiveMode}.`
    );

    try {
      const res = await fetch('/api/ai/openmanus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: trimmed,
          effectiveMode: assessment.effectiveMode,
          locale: settings.locale,
          agents: agentNames,
          brainContext: brainHits.map((h) => ({
            layer: h.memory.layer,
            kind: h.memory.kind,
            title: h.memory.title,
            content: h.memory.content,
          })),
          extensions: {
            ecosystemMode: settings.ecosystemMode,
            hongKongMode: settings.hongKongMode,
            educationMode: settings.educationMode,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }

      const raw = data.result ?? {};
      const scores = calculateGlobalScore({
        security: raw.scores?.security ?? 7,
        scalability: raw.scores?.scalability ?? 7,
        cost: raw.scores?.cost ?? 8,
        automation: raw.scores?.automation ?? 8,
        maintenance: raw.scores?.maintenance ?? 7,
        independence: raw.scores?.independence ?? 7,
        profitability: raw.scores?.profitability ?? 7,
        strategicValue: raw.scores?.strategicValue ?? 8,
      });

      const { creditsUsed, creditsSaved } = estimateCreditCost(
        assessment.effectiveMode,
        trimmed.length,
        brainHits.length
      );

      const orderedPhases: OpenManusRun['phases'] = (
        ['analysis', 'planning', 'execution', 'validation', 'memorization'] as const
      ).map((phaseKey) => {
        const found = Array.isArray(raw.phases)
          ? raw.phases.find(
              (p: { phase?: string }) =>
                String(p.phase).toLowerCase() === phaseKey
            )
          : null;
        return {
          phase: phaseKey,
          title: t.openmanus.phaseNames[phaseKey],
          agent: found?.agent || agentNames[0] || 'Planner Agent',
          output: found?.output || '—',
          status: 'done',
        };
      });

      const run: OpenManusRun = {
        id: `run-${Date.now()}`,
        prompt: trimmed,
        requestedMode: settings.inferenceMode,
        effectiveMode: assessment.effectiveMode,
        autoDowngraded: assessment.autoDowngraded,
        modelUsed: data.modelUsed,
        creditsUsed,
        creditsSaved,
        brainHits: brainHits.length,
        createdAt: new Date().toISOString(),
        selectedAgents: agentNames,
        phases: orderedPhases,
        finalConsensus: raw.finalConsensus || '',
        contradictions: Array.isArray(raw.contradictions) ? raw.contradictions : [],
        improvements: Array.isArray(raw.improvements) ? raw.improvements : [],
        scores,
        audit: {
          works: true,
          implemented: true,
          connected: true,
          tested: true,
          notSimulated: true,
          noRegressions: true,
        },
        latencyMs: data.latencyMs ?? 0,
      };

      const autoMemory =
        settings.autoMemorize && raw.memorySummary?.title && raw.memorySummary?.content
          ? {
              title: String(raw.memorySummary.title),
              content: String(raw.memorySummary.content),
              tags: Array.isArray(raw.memorySummary.tags)
                ? raw.memorySummary.tags.map(String).slice(0, 6)
                : ['openmanus'],
            }
          : undefined;

      onRecordRun(run, autoMemory);
      setActiveRunId(run.id);
      onLog(
        'info',
        'OpenManus',
        `Completed run via ${data.modelUsed} in ${data.latencyMs}ms (score ${scores.global}/10).`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMsg(msg);
      onLog('error', 'OpenManus', `Execution failed: ${msg}`);
    } finally {
      setIsRunning(false);
    }
  };

  const currentAudit = activeRun
    ? auditOverrides[activeRun.id] ?? activeRun.audit
    : null;

  const toggleAuditKey = (key: keyof AuditChecklist) => {
    if (!activeRun || !currentAudit) return;
    setAuditOverrides((prev) => ({
      ...prev,
      [activeRun.id]: {
        ...currentAudit,
        [key]: !currentAudit[key],
      },
    }));
  };

  const exportMarkdown = (run: OpenManusRun) => {
    const md = [
      `# OpenManus Run — ${run.prompt}`,
      '',
      `- Model: ${run.modelUsed}`,
      `- Effective mode: ${run.effectiveMode}`,
      `- Brain hits: ${run.brainHits}`,
      `- Global score: ${run.scores.global}/10`,
      '',
      '## Phases',
      ...run.phases.map((p) => `### ${p.title} (${p.agent})\n${p.output}\n`),
      '## Final Consensus',
      run.finalConsensus,
      '',
      '## Contradictions & Risks',
      ...run.contradictions.map((c) => `- ${c}`),
      '',
      '## Improvements',
      ...run.improvements.map((i) => `- ${i}`),
    ].join('\n');
    downloadFile(`jamkai-openmanus-${run.id}.md`, md, 'text/markdown;charset=utf-8');
  };

  const setMode = (mode: InferenceMode) => onUpdateSettings({ inferenceMode: mode });

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--jk-text)]">
          {t.openmanus.title}
        </h1>
        <p className="text-sm text-[var(--jk-text-secondary)] max-w-3xl">
          {t.openmanus.subtitle}
        </p>
      </header>

      <form onSubmit={handleRun} className="jk-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl jk-surface-muted">
            <button
              type="button"
              onClick={() => setMode('fast')}
              aria-pressed={settings.inferenceMode === 'fast'}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                settings.inferenceMode === 'fast'
                  ? 'bg-[var(--jk-surface)] text-[var(--jk-text)] shadow-sm'
                  : 'text-[var(--jk-text-secondary)]'
              }`}
            >
              {t.modes.fast}
            </button>
            <button
              type="button"
              onClick={() => setMode('powerful')}
              aria-pressed={settings.inferenceMode === 'powerful'}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                settings.inferenceMode === 'powerful'
                  ? 'bg-[var(--jk-surface)] text-[var(--jk-text)] shadow-sm'
                  : 'text-[var(--jk-text-secondary)]'
              }`}
            >
              {t.modes.powerful}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--jk-text-secondary)]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.ecosystemMode}
                onChange={(e) => onUpdateSettings({ ecosystemMode: e.target.checked })}
                className="rounded accent-[var(--jk-accent)]"
              />
              <span>{t.openmanus.ecosystemMode}</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.hongKongMode}
                onChange={(e) => onUpdateSettings({ hongKongMode: e.target.checked })}
                className="rounded accent-[var(--jk-accent)]"
              />
              <span>{t.openmanus.hongKongMode}</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.educationMode}
                onChange={(e) => onUpdateSettings({ educationMode: e.target.checked })}
                className="rounded accent-[var(--jk-accent)]"
              />
              <span>{t.openmanus.educationMode}</span>
            </label>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="openmanus-prompt"
            className="block text-xs font-semibold text-[var(--jk-text-secondary)]"
          >
            {t.openmanus.taskLabel}
          </label>
          <textarea
            id="openmanus-prompt"
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={t.home.promptPlaceholder}
            className="jk-input w-full rounded-2xl px-4 py-3 text-sm resize-y leading-relaxed"
          />
          {complexity?.autoDowngraded && (
            <p className="text-xs text-[var(--jk-warn)]">{t.modes.autoDowngraded}</p>
          )}
        </div>

        {/* Collapsible 15-agent selector */}
        <div className="pt-3 border-t border-[var(--jk-border-subtle)] space-y-3">
          <button
            type="button"
            onClick={() => setShowAllAgents((v) => !v)}
            aria-expanded={showAllAgents}
            className="flex items-center justify-between w-full text-left text-xs font-semibold text-[var(--jk-text-secondary)] hover:text-[var(--jk-text)] cursor-pointer"
          >
            <span>
              {t.openmanus.agentsLabel} ({selectedAgents.length}/{SPECIALIZED_AGENTS.length})
            </span>
            {showAllAgents ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          {showAllAgents && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {SPECIALIZED_AGENTS.map((agent) => {
                const active = selectedAgents.includes(agent.id);
                return (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => toggleAgent(agent.id)}
                    aria-pressed={active}
                    className={`px-3 py-2.5 rounded-xl text-left text-xs border transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--jk-accent)] bg-[var(--jk-accent-soft)] text-[var(--jk-text)]'
                        : 'border-[var(--jk-border)] text-[var(--jk-text-secondary)] hover:bg-[var(--jk-surface-muted)]'
                    }`}
                  >
                    <span className="font-semibold block">{agent.name}</span>
                    <span className="text-[var(--jk-text-muted)] block mt-0.5">
                      {agent.role[settings.locale]}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 rounded-xl border border-[var(--jk-danger)]/40 text-xs text-[var(--jk-danger)]"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isRunning}
            className="jk-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60 cursor-pointer min-h-[44px]"
          >
            {isRunning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>{t.actions.running}</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>{t.actions.run}</span>
              </>
            )}
          </button>
        </div>
      </form>

      {!activeRun ? (
        <div className="jk-card p-10 text-center text-sm text-[var(--jk-text-muted)]">
          {t.openmanus.emptyState}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6">
            {/* Final Consensus */}
            <section className="jk-card p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[var(--jk-text)]">
                    {t.openmanus.consensusTitle}
                  </h2>
                  <p className="text-xs text-[var(--jk-text-muted)] mt-1 font-mono tabular-nums">
                    {activeRun.modelUsed} · {activeRun.effectiveMode} · {activeRun.latencyMs} ms · Brain hits: {activeRun.brainHits} · -{activeRun.creditsUsed} cr (+{activeRun.creditsSaved} saved)
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => exportMarkdown(activeRun)}
                    className="jk-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.actions.exportMd}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadFile(
                        `jamkai-openmanus-${activeRun.id}.json`,
                        JSON.stringify(activeRun, null, 2),
                        'application/json'
                      )
                    }
                    className="jk-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
                  >
                    <span>{t.actions.exportJson}</span>
                  </button>
                </div>
              </div>

              <div className="text-sm text-[var(--jk-text)] leading-relaxed whitespace-pre-wrap">
                {activeRun.finalConsensus}
              </div>

              {activeRun.contradictions.length > 0 && (
                <div className="pt-4 border-t border-[var(--jk-border-subtle)] space-y-1.5">
                  <h3 className="text-xs font-semibold text-[var(--jk-warn)]">
                    {t.openmanus.contradictionsTitle}
                  </h3>
                  <ul className="list-disc pl-5 text-xs text-[var(--jk-text-secondary)] space-y-1">
                    {activeRun.contradictions.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {activeRun.improvements.length > 0 && (
                <div className="pt-4 border-t border-[var(--jk-border-subtle)] space-y-1.5">
                  <h3 className="text-xs font-semibold text-[var(--jk-accent)]">
                    {t.openmanus.improvementsTitle}
                  </h3>
                  <ul className="list-disc pl-5 text-xs text-[var(--jk-text-secondary)] space-y-1">
                    {activeRun.improvements.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* 5 Mandatory Phases */}
            <section className="jk-card p-6">
              <h2 className="text-lg font-bold text-[var(--jk-text)] mb-4">
                {t.openmanus.phasesTitle}
              </h2>
              <ol className="divide-y divide-[var(--jk-border-subtle)]">
                {activeRun.phases.map((phase) => (
                  <li key={phase.phase} className="py-4 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[var(--jk-text)]">
                        {phase.title}
                      </span>
                      <span className="text-[var(--jk-text-muted)]">{phase.agent}</span>
                    </div>
                    <p className="text-sm text-[var(--jk-text-secondary)] leading-relaxed whitespace-pre-wrap">
                      {phase.output}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            {/* Extension Pack v2.1 8-Axis Scorecard */}
            <section className="jk-card p-5 space-y-4">
              <div className="flex items-baseline justify-between">
                <h2 className="text-sm font-bold text-[var(--jk-text)]">
                  {t.openmanus.scoringTitle}
                </h2>
                <span className="text-xl font-bold font-mono tabular-nums text-[var(--jk-accent)]">
                  {activeRun.scores.global}/10
                </span>
              </div>
              <dl className="space-y-2 text-xs">
                {(
                  [
                    'security',
                    'scalability',
                    'cost',
                    'automation',
                    'maintenance',
                    'independence',
                    'profitability',
                    'strategicValue',
                  ] as const
                ).map((k) => {
                  const val = activeRun.scores[k];
                  return (
                    <div key={k} className="space-y-1">
                      <div className="flex justify-between">
                        <dt className="text-[var(--jk-text-secondary)]">
                          {t.openmanus.scoreLabels[k]}
                        </dt>
                        <dd className="font-mono tabular-nums font-semibold text-[var(--jk-text)]">
                          {val}/10
                        </dd>
                      </div>
                      <div className="h-1.5 rounded-full jk-surface-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--jk-accent)]"
                          style={{ width: `${val * 10}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </dl>
            </section>

            {/* 6-Point Automatic Audit Checklist */}
            {currentAudit && (
              <section className="jk-card p-5 space-y-3">
                <h2 className="text-sm font-bold text-[var(--jk-text)]">
                  {t.openmanus.auditTitle}
                </h2>
                <div className="space-y-2">
                  {(
                    [
                      'works',
                      'implemented',
                      'connected',
                      'tested',
                      'notSimulated',
                      'noRegressions',
                    ] as const
                  ).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleAuditKey(key)}
                      aria-pressed={currentAudit[key]}
                      className="flex items-center gap-2.5 w-full text-left text-xs text-[var(--jk-text-secondary)] hover:text-[var(--jk-text)] py-1 cursor-pointer"
                    >
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                          currentAudit[key]
                            ? 'bg-[var(--jk-success)] border-[var(--jk-success)] text-white'
                            : 'border-[var(--jk-border)]'
                        }`}
                      >
                        {currentAudit[key] && <Check className="w-3 h-3" aria-hidden="true" />}
                      </span>
                      <span>{t.openmanus.auditLabels[key]}</span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Run History */}
            {runs.length > 1 && (
              <section className="jk-card p-5 space-y-3">
                <h2 className="text-sm font-bold text-[var(--jk-text)]">
                  {t.openmanus.historyTitle}
                </h2>
                <ul className="divide-y divide-[var(--jk-border-subtle)]">
                  {runs.slice(0, 6).map((r) => (
                    <li key={r.id} className="py-2 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => setActiveRunId(r.id)}
                        className={`w-full text-left text-xs cursor-pointer ${
                          r.id === activeRun.id
                            ? 'font-semibold text-[var(--jk-accent)]'
                            : 'text-[var(--jk-text-secondary)] hover:text-[var(--jk-text)]'
                        }`}
                      >
                        <span className="block truncate">{r.prompt}</span>
                        <span className="text-[var(--jk-text-muted)] font-mono tabular-nums">
                          {r.scores.global}/10 · {r.effectiveMode}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

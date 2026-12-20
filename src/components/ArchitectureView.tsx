import { useMemo, useState } from 'react';
import type { InferenceMode, VerificationStatus } from '../types';
import type { TranslationDict } from '../i18n/translations';
import {
  ANTI_DEPENDENCE_PLAN,
  ANTI_SIMULATION_MATRIX,
  ARCHITECTURE_DELIVERABLES,
} from '../data/catalog';
import { calculateRealTCO, MODEL_CATALOG, selectOptimalModel } from '../utils/engine';

interface ArchitectureViewProps {
  t: TranslationDict;
  inferenceMode: InferenceMode;
}

type ArchTab = 'deliverables' | 'matrix' | 'router' | 'tco' | 'strategy';

export function ArchitectureView({ t, inferenceMode }: ArchitectureViewProps) {
  const [tab, setTab] = useState<ArchTab>('deliverables');
  const [selectedDoc, setSelectedDoc] = useState(ARCHITECTURE_DELIVERABLES[0].number);
  const [statusFilter, setStatusFilter] = useState<VerificationStatus | 'all'>('all');

  // Router simulator state
  const [ramGb, setRamGb] = useState(12);
  const [contextK, setContextK] = useState(64);
  const [preferLocal, setPreferLocal] = useState(true);

  // TCO calculator state
  const [users, setUsers] = useState(500);
  const [tasksPerDay, setTasksPerDay] = useState(12);
  const [localOffload, setLocalOffload] = useState(70);
  const [cloudSync, setCloudSync] = useState(true);

  const activeDoc =
    ARCHITECTURE_DELIVERABLES.find((d) => d.number === selectedDoc) ??
    ARCHITECTURE_DELIVERABLES[0];

  const routeResult = useMemo(
    () =>
      selectOptimalModel({
        availableRamGb: ramGb,
        requiredContextK: contextK,
        mode: inferenceMode,
        preferLocal,
      }),
    [ramGb, contextK, inferenceMode, preferLocal]
  );

  const tcoScenarios = useMemo(
    () =>
      calculateRealTCO({
        activeUsers: users,
        dailyTasksPerUser: tasksPerDay,
        localOffloadPct: localOffload,
        includeCloudSync: cloudSync,
      }),
    [users, tasksPerDay, localOffload, cloudSync]
  );

  const filteredMatrix =
    statusFilter === 'all'
      ? ANTI_SIMULATION_MATRIX
      : ANTI_SIMULATION_MATRIX.filter((i) => i.status === statusFilter);

  const statusText = (s: VerificationStatus) =>
    s === 'verified'
      ? t.status.verified
      : s === 'pending'
      ? t.status.pending
      : t.status.unimplemented;

  const statusColor = (s: VerificationStatus) =>
    s === 'verified'
      ? 'text-[var(--jk-success)]'
      : s === 'pending'
      ? 'text-[var(--jk-warn)]'
      : 'text-[var(--jk-danger)]';

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--jk-text)]">
          {t.architecture.title}
        </h1>
        <p className="text-sm text-[var(--jk-text-secondary)] max-w-3xl">
          {t.architecture.subtitle}
        </p>
      </header>

      <div
        role="tablist"
        aria-label={t.architecture.title}
        className="inline-flex items-center gap-1 p-1 rounded-xl jk-surface-muted overflow-x-auto max-w-full"
      >
        {(['deliverables', 'matrix', 'router', 'tco', 'strategy'] as const).map((k) => (
          <button
            key={k}
            role="tab"
            type="button"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              tab === k
                ? 'bg-[var(--jk-surface)] text-[var(--jk-text)] shadow-sm'
                : 'text-[var(--jk-text-secondary)] hover:text-[var(--jk-text)]'
            }`}
          >
            {t.architecture.tabs[k]}
          </button>
        ))}
      </div>

      {/* 15 DELIVERABLES */}
      {tab === 'deliverables' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <nav
            aria-label={t.architecture.tabs.deliverables}
            className="lg:col-span-4 jk-card p-3 max-h-[620px] overflow-y-auto divide-y divide-[var(--jk-border-subtle)]"
          >
            {ARCHITECTURE_DELIVERABLES.map((doc) => (
              <button
                key={doc.number}
                type="button"
                onClick={() => setSelectedDoc(doc.number)}
                className={`w-full text-left px-3 py-3 text-xs transition-colors cursor-pointer rounded-lg ${
                  doc.number === activeDoc.number
                    ? 'bg-[var(--jk-accent-soft)] text-[var(--jk-accent)] font-semibold'
                    : 'text-[var(--jk-text-secondary)] hover:text-[var(--jk-text)] hover:bg-[var(--jk-surface-muted)]'
                }`}
              >
                <span className="font-mono tabular-nums mr-2 opacity-80">{doc.number}.</span>
                <span>{doc.title}</span>
              </button>
            ))}
          </nav>

          <article className="lg:col-span-8 jk-card p-6 sm:p-8 space-y-4">
            <p className="text-xs font-mono tabular-nums text-[var(--jk-text-muted)]">
              {activeDoc.number} / 15 · JAMKAI Creator OS
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--jk-text)]">
              {activeDoc.title}
            </h2>
            <p className="text-sm font-medium text-[var(--jk-text-secondary)]">
              {activeDoc.summary}
            </p>
            <div className="pt-3 border-t border-[var(--jk-border-subtle)] text-sm text-[var(--jk-text)] leading-relaxed whitespace-pre-wrap">
              {activeDoc.content}
            </div>
            {activeDoc.codeBlock && (
              <pre className="p-4 rounded-xl jk-surface-muted text-xs font-mono text-[var(--jk-text)] overflow-x-auto leading-relaxed">
                {activeDoc.codeBlock}
              </pre>
            )}
          </article>
        </div>
      )}

      {/* ANTI-SIMULATION MATRIX */}
      {tab === 'matrix' && (
        <section className="space-y-4">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl jk-surface-muted">
            {(['all', 'verified', 'pending', 'unimplemented'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-[var(--jk-surface)] text-[var(--jk-text)] shadow-sm'
                    : 'text-[var(--jk-text-secondary)]'
                }`}
              >
                {st === 'all' ? 'All' : statusText(st)}
              </button>
            ))}
          </div>

          <div className="jk-card overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-[var(--jk-border)] text-xs text-[var(--jk-text-muted)]">
                  <th className="py-3.5 px-4 font-semibold">Area</th>
                  <th className="py-3.5 px-4 font-semibold">Capability</th>
                  <th className="py-3.5 px-4 font-semibold whitespace-nowrap">Status</th>
                  <th className="py-3.5 px-4 font-semibold">Evidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--jk-border-subtle)]">
                {filteredMatrix.map((row) => (
                  <tr key={row.capability} className="hover:bg-[var(--jk-surface-muted)]/50">
                    <td className="py-3 px-4 font-medium text-[var(--jk-text)] whitespace-nowrap">
                      {row.area}
                    </td>
                    <td className="py-3 px-4 text-[var(--jk-text)]">{row.capability}</td>
                    <td className={`py-3 px-4 font-semibold whitespace-nowrap ${statusColor(row.status)}`}>
                      {statusText(row.status)}
                    </td>
                    <td className="py-3 px-4 text-xs text-[var(--jk-text-secondary)]">
                      {row.evidence}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* MULTI-MODEL & MULTI-API ROUTER */}
      {tab === 'router' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section className="lg:col-span-5 jk-card p-6 space-y-5">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="router-ram">{t.architecture.router.ramLabel}</label>
                  <span className="font-mono tabular-nums">{ramGb} GB</span>
                </div>
                <input
                  id="router-ram"
                  type="range"
                  min={4}
                  max={24}
                  step={2}
                  value={ramGb}
                  onChange={(e) => setRamGb(Number(e.target.value))}
                  className="w-full accent-[var(--jk-accent)]"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="router-ctx">{t.architecture.router.contextLabel}</label>
                  <span className="font-mono tabular-nums">{contextK}K</span>
                </div>
                <input
                  id="router-ctx"
                  type="range"
                  min={8}
                  max={1000}
                  step={8}
                  value={contextK}
                  onChange={(e) => setContextK(Number(e.target.value))}
                  className="w-full accent-[var(--jk-accent)]"
                />
              </div>

              <label className="inline-flex items-center gap-2.5 text-xs text-[var(--jk-text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={preferLocal}
                  onChange={(e) => setPreferLocal(e.target.checked)}
                  className="accent-[var(--jk-accent)]"
                />
                <span>{t.architecture.router.localFirst}</span>
              </label>
            </section>

            <section className="lg:col-span-7 jk-card p-6 space-y-4">
              <p className="text-xs text-[var(--jk-text-muted)]">
                {t.architecture.router.recommended}
              </p>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-xl font-bold text-[var(--jk-text)]">
                  {routeResult.selected.name}
                </h2>
                <span className="text-sm font-mono tabular-nums text-[var(--jk-accent)] font-semibold">
                  ${routeResult.selected.costPer1MTokensUsd.toFixed(2)} / 1M tok
                </span>
              </div>
              <p className="text-xs text-[var(--jk-text-secondary)] font-mono tabular-nums">
                {routeResult.selected.runtime} · RAM ≥ {routeResult.selected.minRamGb} GB · Max {routeResult.selected.maxContextK}K · Rule: {routeResult.ruleApplied} · {statusText(routeResult.selected.status)}
              </p>

              <div className="pt-4 border-t border-[var(--jk-border-subtle)] space-y-2">
                <h3 className="text-xs font-semibold text-[var(--jk-text-secondary)]">
                  {t.architecture.router.fallbackChain}
                </h3>
                <ol className="space-y-1.5 text-xs text-[var(--jk-text-secondary)]">
                  {routeResult.fallbackChain.map((m, i) => (
                    <li key={m.id} className="flex items-center justify-between gap-2">
                      <span>
                        <span className="font-mono tabular-nums mr-2">{i + 1}.</span>
                        {m.name} ({m.runtime})
                      </span>
                      <span className="font-mono tabular-nums">
                        ${m.costPer1MTokensUsd.toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          </div>

          <div className="jk-card overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--jk-border)] text-[var(--jk-text-muted)]">
                  <th className="py-3 px-4">Model</th>
                  <th className="py-3 px-4">Tier</th>
                  <th className="py-3 px-4">Runtime</th>
                  <th className="py-3 px-4 text-right">Min RAM</th>
                  <th className="py-3 px-4 text-right">Context</th>
                  <th className="py-3 px-4 text-right">$/1M tok</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--jk-border-subtle)]">
                {MODEL_CATALOG.map((m) => (
                  <tr key={m.id}>
                    <td className="py-2.5 px-4 font-semibold text-[var(--jk-text)]">{m.name}</td>
                    <td className="py-2.5 px-4 text-[var(--jk-text-secondary)]">{m.tier}</td>
                    <td className="py-2.5 px-4 text-[var(--jk-text-secondary)]">{m.runtime}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">{m.minRamGb} GB</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">{m.maxContextK}K</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">${m.costPer1MTokensUsd.toFixed(2)}</td>
                    <td className={`py-2.5 px-4 font-medium ${statusColor(m.status)}`}>
                      {statusText(m.status)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REAL TCO CALCULATOR */}
      {tab === 'tco' && (
        <div className="space-y-6">
          <section className="jk-card p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="tco-users" className="block text-xs font-semibold text-[var(--jk-text-secondary)]">
                {t.architecture.tco.users}
              </label>
              <input
                id="tco-users"
                type="number"
                min={1}
                max={1000000}
                value={users}
                onChange={(e) => setUsers(Number(e.target.value) || 1)}
                className="jk-input w-full rounded-xl px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="tco-tasks" className="block text-xs font-semibold text-[var(--jk-text-secondary)]">
                {t.architecture.tco.tasksPerDay}
              </label>
              <input
                id="tco-tasks"
                type="number"
                min={1}
                max={500}
                value={tasksPerDay}
                onChange={(e) => setTasksPerDay(Number(e.target.value) || 1)}
                className="jk-input w-full rounded-xl px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold text-[var(--jk-text-secondary)]">
                <label htmlFor="tco-offload">{t.architecture.tco.localOffload}</label>
                <span className="font-mono tabular-nums">{localOffload}%</span>
              </div>
              <input
                id="tco-offload"
                type="range"
                min={0}
                max={95}
                step={5}
                value={localOffload}
                onChange={(e) => setLocalOffload(Number(e.target.value))}
                className="w-full accent-[var(--jk-accent)] mt-2"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-xs text-[var(--jk-text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={cloudSync}
                  onChange={(e) => setCloudSync(e.target.checked)}
                  className="accent-[var(--jk-accent)]"
                />
                <span>{t.architecture.tco.cloudSync}</span>
              </label>
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {tcoScenarios.map((sc) => (
              <section key={sc.label} className="jk-card p-6 space-y-4">
                <h2 className="text-base font-bold text-[var(--jk-text)]">
                  {t.architecture.tco[sc.label]}
                </h2>
                <dl className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-[var(--jk-text-muted)]">{t.architecture.tco.initial}</dt>
                    <dd className="font-mono tabular-nums font-semibold">${sc.initialUsd.toLocaleString()}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--jk-text-muted)]">{t.architecture.tco.monthly}</dt>
                    <dd className="font-mono tabular-nums font-semibold">${sc.monthlyUsd.toLocaleString()}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--jk-text-muted)]">{t.architecture.tco.annual}</dt>
                    <dd className="font-mono tabular-nums font-bold text-[var(--jk-accent)]">${sc.annualUsd.toLocaleString()}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--jk-text-muted)]">{t.architecture.tco.perUser}</dt>
                    <dd className="font-mono tabular-nums">${sc.perUserMonthlyUsd.toFixed(2)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--jk-text-muted)]">{t.architecture.tco.hidden}</dt>
                    <dd className="font-mono tabular-nums">${sc.hiddenCostsUsd.toLocaleString()}/mo</dd>
                  </div>
                </dl>
                <div className="pt-3 border-t border-[var(--jk-border-subtle)] text-xs text-[var(--jk-text-secondary)]">
                  <ul className="list-disc pl-4 space-y-1">
                    {sc.criticalDependencies.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </div>
              </section>
            ))}
          </div>
        </div>
      )}

      {/* ECOSYSTEM, ANTI-DEPENDENCE & HONG KONG */}
      {tab === 'strategy' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-7 jk-card p-6 space-y-4">
            <h2 className="text-lg font-bold text-[var(--jk-text)]">
              Anti-Dependencia (Contingencia por proveedor)
            </h2>
            <ul className="divide-y divide-[var(--jk-border-subtle)] text-xs">
              {ANTI_DEPENDENCE_PLAN.map((row) => (
                <li key={row.provider} className="py-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[var(--jk-text)]">
                      {row.provider}
                    </span>
                    <span className="text-[var(--jk-text-muted)]">{row.impact}</span>
                  </div>
                  <p className="text-[var(--jk-text-secondary)] leading-relaxed">
                    {row.contingency}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="lg:col-span-5 space-y-5">
            <div className="jk-card p-6 space-y-2.5">
              <h2 className="text-base font-bold text-[var(--jk-text)]">
                Modo Hong Kong & Expansión APAC
              </h2>
              <p className="text-xs text-[var(--jk-text-secondary)] leading-relaxed">
                • Fiscalidad territorial de dos tramos: 8.25% sobre los primeros 2M HKD de beneficio cualificado (16.5% resto) y sin IVA/GST local.
              </p>
              <p className="text-xs text-[var(--jk-text-secondary)] leading-relaxed">
                • Subvenciones evaluables: Cyberport Incubation Programme, HKSTP Ideation/Incubation y BUD Fund para expansión en China continental y ASEAN.
              </p>
              <p className="text-xs text-[var(--jk-text-secondary)] leading-relaxed">
                • Ventaja JAMKAI: app trilingüe nativa (ES / EN / 中文) con enfoque local-first compatible con requisitos estrictos de privacidad empresarial en Europa y Asia.
              </p>
            </div>

            <div className="jk-card p-6 space-y-2.5">
              <h2 className="text-base font-bold text-[var(--jk-text)]">
                Regla Final JAMKAI v2.1
              </h2>
              <p className="text-xs text-[var(--jk-text-secondary)] leading-relaxed">
                Ecosistema &gt; proyecto individual · Largo plazo &gt; corto plazo · Activos propios &gt; dependencias externas · Valor real &gt; apariencia.
              </p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

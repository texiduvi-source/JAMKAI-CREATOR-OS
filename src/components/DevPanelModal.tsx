import { useEffect, useRef, useState } from 'react';
import {
  Download,
  KeyRound,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  AppSettings,
  BrainMemory,
  CreditState,
  DevSubscriptionPlan,
  DevUser,
  OpenManusRun,
  SavedContentItem,
  SystemLog,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import {
  decryptJSON,
  encryptJSON,
  type EncryptedEnvelope,
  verifyAes256RoundTrip,
} from '../utils/crypto';

type DevTab =
  | 'stats'
  | 'logs'
  | 'brain'
  | 'ai'
  | 'memory'
  | 'security'
  | 'backups'
  | 'users'
  | 'content'
  | 'subscriptions';

interface DevPanelModalProps {
  open: boolean;
  onClose: () => void;
  t: TranslationDict;
  settings: AppSettings;
  credits: CreditState;
  memories: BrainMemory[];
  runs: OpenManusRun[];
  logs: SystemLog[];
  onClearLogs: () => void;
  savedContent: SavedContentItem[];
  onDeleteContent: (id: string) => void;
  users: DevUser[];
  onUpdateUsers: (next: DevUser[]) => void;
  plans: DevSubscriptionPlan[];
  onUpdatePlans: (next: DevSubscriptionPlan[]) => void;
  vaultFingerprint: string;
  onRotateKey: () => Promise<void>;
  onRestoreBackup: (payload: { memories: BrainMemory[]; savedContent?: SavedContentItem[] }) => Promise<void>;
  onLog: (level: 'info' | 'warn' | 'error' | 'security', module: string, message: string) => void;
}

const DEV_TABS: DevTab[] = [
  'stats',
  'logs',
  'brain',
  'ai',
  'memory',
  'security',
  'backups',
  'users',
  'content',
  'subscriptions',
];

export function DevPanelModal({
  open,
  onClose,
  t,
  settings,
  credits,
  memories,
  runs,
  logs,
  onClearLogs,
  savedContent,
  onDeleteContent,
  users,
  onUpdateUsers,
  plans,
  onUpdatePlans,
  vaultFingerprint,
  onRotateKey,
  onRestoreBackup,
  onLog,
}: DevPanelModalProps) {
  const [tab, setTab] = useState<DevTab>('stats');
  const [health, setHealth] = useState<{
    geminiConfigured?: boolean;
    models?: Record<string, string>;
  } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    fetch('/api/health')
      .then((r) => r.json())
      .then(setHealth)
      .catch(() => setHealth(null));
  }, [open]);

  if (!open) return null;

  const storageBreakdown = Object.keys(localStorage)
    .filter((k) => k.startsWith('jamkai_'))
    .map((k) => ({
      key: k,
      bytes: new Blob([localStorage.getItem(k) ?? '']).size,
    }));

  const totalStorageBytes = storageBreakdown.reduce((acc, i) => acc + i.bytes, 0);

  const handleExportEncryptedBackup = async () => {
    const envelope = await encryptJSON({
      exportedAt: new Date().toISOString(),
      version: '2.1.0',
      memories,
      savedContent,
    });
    const blob = new Blob([JSON.stringify(envelope, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jamkai-vault-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Encrypted AES-256-GCM backup exported.');
    onLog('security', 'DevPanel', 'Exported encrypted AES-256-GCM backup.');
  };

  const handleImportBackup = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as EncryptedEnvelope;
      const decrypted = await decryptJSON<{
        memories: BrainMemory[];
        savedContent?: SavedContentItem[];
      }>(parsed);
      if (!Array.isArray(decrypted.memories)) {
        throw new Error('Backup does not contain a valid memories array.');
      }
      await onRestoreBackup(decrypted);
      setStatusMsg(`Restored ${decrypted.memories.length} encrypted Brain memories.`);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Failed to decrypt backup.');
    }
  };

  const handleVerify = async () => {
    const res = await verifyAes256RoundTrip();
    setStatusMsg(
      res.verified
        ? `AES-256-GCM verified in ${res.latencyMs} ms (${res.fingerprint})`
        : 'AES-256-GCM verification failed.'
    );
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.includes('@')) return;
    onUpdateUsers([
      ...users,
      {
        id: `usr-${Date.now()}`,
        name: newUserName.trim(),
        email: newUserEmail.trim(),
        role: 'Creator',
        plan: 'Free Local',
        active: true,
        lastActive: new Date().toISOString().slice(0, 10),
      },
    ]);
    setNewUserName('');
    setNewUserEmail('');
  };

  const mrr = plans.reduce((sum, p) => sum + p.monthlyUsd * p.activeSubscribers, 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.devPanel.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-6 backdrop-blur-xs"
    >
      <div className="jk-card w-full max-w-5xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[var(--jk-border)]">
          <div>
            <h2 className="text-lg font-bold text-[var(--jk-text)]">
              {t.devPanel.title}
            </h2>
            <p className="text-xs text-[var(--jk-text-muted)]">
              {t.devPanel.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.actions.close}
            className="p-2 rounded-xl hover:bg-[var(--jk-surface-muted)] text-[var(--jk-text-secondary)] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-1 px-4 py-2.5 border-b border-[var(--jk-border-subtle)] overflow-x-auto">
          {DEV_TABS.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                setTab(k);
                setStatusMsg('');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                tab === k
                  ? 'jk-btn-primary'
                  : 'text-[var(--jk-text-secondary)] hover:bg-[var(--jk-surface-muted)]'
              }`}
            >
              {t.devPanel.tabs[k]}
            </button>
          ))}
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5 text-xs sm:text-sm">
          {statusMsg && (
            <p className="text-xs font-mono text-[var(--jk-accent)]">{statusMsg}</p>
          )}

          {tab === 'stats' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl jk-surface-muted">
                <p className="text-xs text-[var(--jk-text-muted)]">OpenManus Runs</p>
                <p className="text-2xl font-bold font-mono tabular-nums mt-1">{runs.length}</p>
              </div>
              <div className="p-4 rounded-xl jk-surface-muted">
                <p className="text-xs text-[var(--jk-text-muted)]">Brain Memories</p>
                <p className="text-2xl font-bold font-mono tabular-nums mt-1">{memories.length}</p>
              </div>
              <div className="p-4 rounded-xl jk-surface-muted">
                <p className="text-xs text-[var(--jk-text-muted)]">Credits Spent</p>
                <p className="text-2xl font-bold font-mono tabular-nums mt-1">{credits.totalSpent}</p>
              </div>
              <div className="p-4 rounded-xl jk-surface-muted">
                <p className="text-xs text-[var(--jk-text-muted)]">Credits Saved</p>
                <p className="text-2xl font-bold font-mono tabular-nums mt-1 text-[var(--jk-success)]">+{credits.totalSavedByBrain}</p>
              </div>
            </div>
          )}

          {tab === 'logs' && (
            <div className="space-y-3">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onClearLogs}
                  className="jk-btn-secondary px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                >
                  {t.actions.reset}
                </button>
              </div>
              <ul className="divide-y divide-[var(--jk-border-subtle)] font-mono text-xs">
                {logs.map((l) => (
                  <li key={l.id} className="py-2 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                    <span className="text-[var(--jk-text-muted)] tabular-nums shrink-0">
                      {l.timestamp.slice(11, 19)}
                    </span>
                    <span className="font-semibold uppercase shrink-0">{l.level}</span>
                    <span className="text-[var(--jk-accent)] shrink-0">{l.module}</span>
                    <span className="text-[var(--jk-text-secondary)] break-all">{l.message}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {tab === 'brain' && (
            <div className="space-y-3">
              <p className="text-xs text-[var(--jk-text-secondary)] font-mono tabular-nums">
                Total: {memories.length} · User: {memories.filter((m) => m.layer === 'user').length} · Project: {memories.filter((m) => m.layer === 'project').length} · App: {memories.filter((m) => m.layer === 'app').length} · Global: {memories.filter((m) => m.layer === 'global').length}
              </p>
              <pre className="p-4 rounded-xl jk-surface-muted text-xs font-mono overflow-x-auto max-h-80">
                {JSON.stringify(memories.slice(0, 10), null, 2)}
              </pre>
            </div>
          )}

          {tab === 'ai' && (
            <div className="space-y-3 text-xs">
              <p>
                Server Gemini API:{' '}
                <strong className={health?.geminiConfigured ? 'text-[var(--jk-success)]' : 'text-[var(--jk-warn)]'}>
                  {health?.geminiConfigured ? 'Configured' : 'Not detected / Check Settings > Secrets'}
                </strong>
              </p>
              <p className="font-mono">
                Fast model: {health?.models?.fast ?? 'gemini-3.1-flash-lite'} · Powerful model: {health?.models?.powerful ?? 'gemini-4-hydrogen'} · TTS: {health?.models?.tts ?? 'gemini-3.8-flash-lite-tts'}
              </p>
              <p className="text-[var(--jk-text-secondary)]">
                Active preference: {settings.inferenceMode} · Local-first: {String(settings.localFirstEnabled)} · Auto-memorize: {String(settings.autoMemorize)}
              </p>
            </div>
          )}

          {tab === 'memory' && (
            <div className="space-y-3">
              <p className="text-xs font-mono tabular-nums">
                Total encrypted client storage: {(totalStorageBytes / 1024).toFixed(2)} KB
              </p>
              <ul className="divide-y divide-[var(--jk-border-subtle)] text-xs font-mono">
                {storageBreakdown.map((item) => (
                  <li key={item.key} className="py-2 flex justify-between">
                    <span>{item.key}</span>
                    <span className="tabular-nums">{(item.bytes / 1024).toFixed(2)} KB</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {tab === 'security' && (
            <div className="space-y-4">
              <p className="text-xs font-mono flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[var(--jk-success)]" aria-hidden="true" />
                <span>Cipher: AES-256-GCM (Web Crypto API) · Key SHA-256: {vaultFingerprint}</span>
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleVerify}
                  className="jk-btn-secondary px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  {t.actions.verifyNow}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await onRotateKey();
                    setStatusMsg('AES-256-GCM master key rotated and Brain re-encrypted.');
                  }}
                  className="jk-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Rotate AES-256 Key</span>
                </button>
              </div>
            </div>
          )}

          {tab === 'backups' && (
            <div className="space-y-4">
              <p className="text-xs text-[var(--jk-text-secondary)]">
                Export or restore your local Brain vault encrypted with your active AES-256-GCM key.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleExportEncryptedBackup}
                  className="jk-btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Export encrypted backup</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImportBackup(f);
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="jk-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>Import encrypted backup</span>
                </button>
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="space-y-4">
              <form onSubmit={handleAddUser} className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="Name"
                  aria-label="New user name"
                  className="jk-input rounded-xl px-3 py-2 text-xs"
                />
                <input
                  type="email"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="email@jamkai.os"
                  aria-label="New user email"
                  className="jk-input rounded-xl px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="jk-btn-primary inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </form>
              <ul className="divide-y divide-[var(--jk-border-subtle)] text-xs">
                {users.map((u) => (
                  <li key={u.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div>
                      <span className="font-semibold text-[var(--jk-text)]">{u.name}</span>{' '}
                      <span className="text-[var(--jk-text-muted)]">· {u.email} · {u.role} · {u.plan}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateUsers(
                          users.map((x) => (x.id === u.id ? { ...x, active: !x.active } : x))
                        )
                      }
                      className="jk-btn-secondary px-2.5 py-1 rounded-lg text-xs cursor-pointer"
                    >
                      {u.active ? 'Active' : 'Suspended'}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {tab === 'content' && (
            <div className="space-y-2">
              {savedContent.length === 0 ? (
                <p className="text-xs text-[var(--jk-text-muted)]">No saved studio assets yet.</p>
              ) : (
                <ul className="divide-y divide-[var(--jk-border-subtle)] text-xs">
                  {savedContent.map((c) => (
                    <li key={c.id} className="py-2.5 flex items-center justify-between gap-3">
                      <span className="truncate">
                        <strong>{c.title}</strong> · {c.studio} · {c.modelUsed}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteContent(c.id)}
                        aria-label={`Delete '${c.title}'`}
                        className="p-1.5 text-[var(--jk-text-muted)] hover:text-[var(--jk-danger)] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {tab === 'subscriptions' && (
            <div className="space-y-4">
              <p className="text-xs font-mono tabular-nums">
                Estimated MRR: <strong>${mrr.toLocaleString()}/mo</strong>
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {plans.map((p) => (
                  <div key={p.id} className="p-4 rounded-xl jk-surface-muted space-y-2 text-xs">
                    <p className="font-bold text-sm text-[var(--jk-text)]">{p.name}</p>
                    <p className="text-[var(--jk-text-muted)]">{p.audience}</p>
                    <label className="block space-y-1">
                      <span>USD / month</span>
                      <input
                        type="number"
                        min={0}
                        value={p.monthlyUsd}
                        onChange={(e) =>
                          onUpdatePlans(
                            plans.map((x) =>
                              x.id === p.id
                                ? { ...x, monthlyUsd: Number(e.target.value) || 0 }
                                : x
                            )
                          )
                        }
                        className="jk-input w-full rounded-lg px-2.5 py-1.5 font-mono tabular-nums"
                      />
                    </label>
                    <p className="font-mono tabular-nums text-[var(--jk-text-secondary)]">
                      {p.creditsIncluded.toLocaleString()} credits · {p.activeSubscribers} users
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

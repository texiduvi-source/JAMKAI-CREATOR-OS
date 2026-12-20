/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Brain,
  Cpu,
  Home,
  Layers,
  Menu,
  Moon,
  Palette,
  ShoppingBag,
  Sun,
  Wand2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type {
  AppSettings,
  BrainLayer,
  BrainMemory,
  BrainRecordKind,
  CreditState,
  DevSubscriptionPlan,
  DevUser,
  Locale,
  NavSection,
  OpenManusRun,
  SavedContentItem,
  StudioId,
  SystemLog,
  ThemeId,
} from './types';
import { TRANSLATIONS } from './i18n/translations';
import {
  INITIAL_BRAIN_MEMORIES,
  INITIAL_DEV_USERS,
  INITIAL_PLANS,
} from './data/catalog';
import {
  decryptJSON,
  encryptJSON,
  type EncryptedEnvelope,
  getKeyFingerprint,
  rotateMasterKey,
} from './utils/crypto';
import { HomeView } from './components/HomeView';
import { OpenManusView } from './components/OpenManusView';
import { BrainView } from './components/BrainView';
import { StudiosView } from './components/StudiosView';
import { ArchitectureView } from './components/ArchitectureView';
import { DevPanelModal } from './components/DevPanelModal';
import { AppLogo } from './components/common/PastelIllustrations';
import { ModernHeaderBanner } from './components/ModernHeaderBanner';
import { PWAInstallButton } from './components/PWAInstallButton';
import { MonetizationModal } from './components/MonetizationModal';

const SETTINGS_KEY = 'jamkai_settings_v1';
const BRAIN_VAULT_KEY = 'jamkai_brain_vault_enc_v1';
const CREDITS_KEY = 'jamkai_credits_v1';
const RUNS_KEY = 'jamkai_runs_v1';
const CONTENT_KEY = 'jamkai_saved_content_v1';
const USERS_KEY = 'jamkai_dev_users_v1';
const PLANS_KEY = 'jamkai_dev_plans_v1';

const DEFAULT_SETTINGS: AppSettings = {
  locale: 'es',
  theme: 'classic',
  darkMode: false,
  inferenceMode: 'fast',
  localFirstEnabled: true,
  autoMemorize: true,
  deviceRamGb: 12,
  ecosystemMode: true,
  hongKongMode: false,
  educationMode: false,
};

const DEFAULT_CREDITS: CreditState = {
  balance: 2500,
  totalSpent: 0,
  totalSavedByBrain: 14,
  localFirstRatio: 0.72,
  callsCount: 0,
};

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...safeReadJson<Partial<AppSettings>>(SETTINGS_KEY, {}),
  }));
  const [section, setSection] = useState<NavSection>('home');
  const [activeStudio, setActiveStudio] = useState<StudioId>('content');
  const [pendingPrompt, setPendingPrompt] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [memories, setMemories] = useState<BrainMemory[]>(INITIAL_BRAIN_MEMORIES);
  const [vaultReady, setVaultReady] = useState(false);
  const [vaultFingerprint, setVaultFingerprint] = useState('');

  const [credits, setCredits] = useState<CreditState>(() =>
    safeReadJson<CreditState>(CREDITS_KEY, DEFAULT_CREDITS)
  );
  const [runs, setRuns] = useState<OpenManusRun[]>(() =>
    safeReadJson<OpenManusRun[]>(RUNS_KEY, [])
  );
  const [savedContent, setSavedContent] = useState<SavedContentItem[]>(() =>
    safeReadJson<SavedContentItem[]>(CONTENT_KEY, [])
  );
  const [devUsers, setDevUsers] = useState<DevUser[]>(() =>
    safeReadJson<DevUser[]>(USERS_KEY, INITIAL_DEV_USERS)
  );
  const [devPlans, setDevPlans] = useState<DevSubscriptionPlan[]>(() =>
    safeReadJson<DevSubscriptionPlan[]>(PLANS_KEY, INITIAL_PLANS)
  );
  const [logs, setLogs] = useState<SystemLog[]>([
    {
      id: 'log-boot',
      timestamp: new Date().toISOString(),
      level: 'info',
      module: 'Kernel',
      message: 'JAMKAI Creator OS initialized in local-first mode.',
    },
  ]);

  // Hidden Developer Panel (8 taps on version or copyright)
  const [devPanelOpen, setDevPanelOpen] = useState(false);
  const [monetizationOpen, setMonetizationOpen] = useState(false);
  const [tapCount, setTapCount] = useState(0);
  const [toastMsg, setToastMsg] = useState('');
  const tapTimerRef = useRef<number | null>(null);

  const t = TRANSLATIONS[settings.locale];

  const appendLog = useCallback(
    (level: SystemLog['level'], module: string, message: string) => {
      setLogs((prev) => [
        {
          id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: new Date().toISOString(),
          level,
          module,
          message,
        },
        ...prev.slice(0, 149),
      ]);
    },
    []
  );

  // Sync theme, darkMode, and HTML lang attribute
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', settings.theme);
    root.lang = settings.locale;
    if (settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  // Decrypt Brain vault on boot
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const fp = await getKeyFingerprint();
        if (active) setVaultFingerprint(fp);

        const raw = localStorage.getItem(BRAIN_VAULT_KEY);
        if (raw) {
          const envelope = JSON.parse(raw) as EncryptedEnvelope;
          const decrypted = await decryptJSON<BrainMemory[]>(envelope);
          if (active && Array.isArray(decrypted)) {
            setMemories(decrypted);
            appendLog('security', 'BrainVault', `Decrypted ${decrypted.length} AES-256-GCM memories.`);
          }
        } else {
          const encrypted = await encryptJSON(INITIAL_BRAIN_MEMORIES);
          localStorage.setItem(BRAIN_VAULT_KEY, JSON.stringify(encrypted));
          appendLog('security', 'BrainVault', 'Initialized encrypted AES-256-GCM vault.');
        }
      } catch (err) {
        appendLog(
          'warn',
          'BrainVault',
          `Vault notice: ${err instanceof Error ? err.message : String(err)}`
        );
      } finally {
        if (active) setVaultReady(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [appendLog]);

  // Persist Brain memories encrypted whenever changed after boot
  useEffect(() => {
    if (!vaultReady) return;
    encryptJSON(memories)
      .then((env) => localStorage.setItem(BRAIN_VAULT_KEY, JSON.stringify(env)))
      .catch(() => {});
  }, [memories, vaultReady]);

  useEffect(() => {
    localStorage.setItem(CREDITS_KEY, JSON.stringify(credits));
  }, [credits]);

  useEffect(() => {
    localStorage.setItem(RUNS_KEY, JSON.stringify(runs.slice(0, 20)));
  }, [runs]);

  useEffect(() => {
    localStorage.setItem(CONTENT_KEY, JSON.stringify(savedContent.slice(0, 40)));
  }, [savedContent]);

  useEffect(() => {
    localStorage.setItem(USERS_KEY, JSON.stringify(devUsers));
  }, [devUsers]);

  useEffect(() => {
    localStorage.setItem(PLANS_KEY, JSON.stringify(devPlans));
  }, [devPlans]);

  const updateSettings = (patch: Partial<AppSettings>) =>
    setSettings((prev) => ({ ...prev, ...patch }));

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(''), 2800);
  };

  const handleSecretTap = () => {
    if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    const next = tapCount + 1;
    if (next >= 8) {
      setTapCount(0);
      setDevPanelOpen(true);
      showToast(t.devPanel.unlockedToast);
      appendLog('security', 'DevPanel', 'Hidden developer panel unlocked (8 taps).');
    } else {
      setTapCount(next);
      tapTimerRef.current = window.setTimeout(() => setTapCount(0), 2200);
    }
  };

  const handleAddMemory = (item: {
    layer: BrainLayer;
    kind: BrainRecordKind;
    title: string;
    content: string;
    tags: string[];
    source: string;
  }) => {
    const now = new Date().toISOString();
    const entry: BrainMemory = {
      id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      ...item,
      createdAt: now,
      updatedAt: now,
      encrypted: true,
    };
    setMemories((prev) => [entry, ...prev]);
    appendLog('info', 'Brain', `Stored encrypted memory: "${entry.title}".`);
  };

  const handleDeleteMemory = (id: string) => {
    setMemories((prev) => prev.filter((m) => m.id !== id));
    appendLog('info', 'Brain', `Removed memory ${id}.`);
  };

  const handleConsumeCredits = (used: number, saved: number) => {
    setCredits((prev) => ({
      ...prev,
      balance: Math.max(0, prev.balance - used),
      totalSpent: prev.totalSpent + used,
      totalSavedByBrain: prev.totalSavedByBrain + saved,
      callsCount: prev.callsCount + 1,
    }));
  };

  const handleRecordRun = (
    run: OpenManusRun,
    autoMemory?: { title: string; content: string; tags: string[] }
  ) => {
    setRuns((prev) => [run, ...prev]);
    handleConsumeCredits(run.creditsUsed, run.creditsSaved);
    if (autoMemory) {
      handleAddMemory({
        layer: 'project',
        kind: 'decision',
        title: autoMemory.title,
        content: autoMemory.content,
        tags: autoMemory.tags,
        source: 'OpenManus',
      });
    }
  };

  const handleRotateKey = async () => {
    const newKey = await rotateMasterKey();
    const fp = await getKeyFingerprint(newKey);
    const reEncrypted = await encryptJSON(memories, newKey);
    localStorage.setItem(BRAIN_VAULT_KEY, JSON.stringify(reEncrypted));
    setVaultFingerprint(fp);
    appendLog('security', 'BrainVault', `Rotated AES-256-GCM key (${fp}).`);
  };

  const handleRestoreBackup = async (payload: {
    memories: BrainMemory[];
    savedContent?: SavedContentItem[];
  }) => {
    setMemories(payload.memories);
    if (Array.isArray(payload.savedContent)) {
      setSavedContent(payload.savedContent);
    }
    appendLog('security', 'DevPanel', `Restored ${payload.memories.length} memories from backup.`);
  };

  const navItems: Array<{ id: NavSection; label: string; icon: typeof Home }> = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'openmanus', label: t.nav.openmanus, icon: Cpu },
    { id: 'studios', label: t.nav.studios, icon: Wand2 },
    { id: 'brain', label: t.nav.brain, icon: Brain },
    { id: 'architecture', label: t.nav.architecture, icon: Layers },
  ];

  const selectTheme = (theme: ThemeId) => {
    // When switching to Midnight, default smoothly to dark unless user explicitly toggles back
    if (theme === 'midnight') {
      updateSettings({ theme, darkMode: true });
    } else {
      updateSettings({ theme });
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            setSection('home');
            setMobileMenuOpen(false);
          }}
          className="flex items-center gap-2.5 text-base font-extrabold tracking-tight text-[var(--jk-text)] whitespace-nowrap cursor-pointer"
        >
          <AppLogo className="w-7 h-7 shrink-0" />
          <span>{t.brand}</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label={t.actions.close}
          className="lg:hidden p-2 rounded-lg text-[var(--jk-text-secondary)] hover:bg-[var(--jk-surface-muted)] cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Gumroad Monetization Quick Launcher */}
      <div className="px-3 mb-2">
        <button
          type="button"
          onClick={() => {
            setMonetizationOpen(true);
            setMobileMenuOpen(false);
          }}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-amber-500 to-rose-500 shadow-xs hover:brightness-110 transition cursor-pointer"
        >
          <span className="flex items-center gap-1.5">
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Monetizar / Gumroad</span>
          </span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/20">PRO</span>
        </button>
      </div>

      <nav aria-label="Main navigation" className="px-3 space-y-1 flex-1">
        {navItems.map(({ id, label, icon: Icon }) => {
          const active = section === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setSection(id);
                setMobileMenuOpen(false);
              }}
              aria-current={active ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap cursor-pointer min-h-[44px] ${
                active
                  ? 'bg-[var(--jk-accent-soft)] text-[var(--jk-accent)] font-semibold'
                  : 'text-[var(--jk-text-secondary)] hover:text-[var(--jk-text)] hover:bg-[var(--jk-surface-muted)]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Secondary organized settings (Themes + Languages) */}
      <div className="px-4 py-4 border-t border-[var(--jk-border-subtle)] space-y-3.5">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[var(--jk-text-muted)] flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.themes.label}</span>
          </p>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl jk-surface-muted">
            {(['classic', 'pastel', 'midnight'] as const).map((th) => (
              <button
                key={th}
                type="button"
                onClick={() => selectTheme(th)}
                aria-pressed={settings.theme === th}
                className={`px-1.5 py-1.5 rounded-lg text-[11px] font-medium truncate cursor-pointer transition-colors ${
                  settings.theme === th
                    ? 'bg-[var(--jk-surface)] text-[var(--jk-text)] shadow-sm'
                    : 'text-[var(--jk-text-secondary)] hover:text-[var(--jk-text)]'
                }`}
              >
                {th === 'pastel' ? 'Pastel' : t.themes[th]}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Language"
            className="inline-flex items-center gap-0.5 p-1 rounded-xl jk-surface-muted"
          >
            {(
              [
                ['es', 'ES'],
                ['en', 'EN'],
                ['zh', '中文'],
              ] as Array<[Locale, string]>
            ).map(([code, label]) => (
              <button
                key={code}
                type="button"
                onClick={() => updateSettings({ locale: code })}
                aria-pressed={settings.locale === code}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  settings.locale === code
                    ? 'bg-[var(--jk-surface)] text-[var(--jk-text)] shadow-sm'
                    : 'text-[var(--jk-text-secondary)] hover:text-[var(--jk-text)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => updateSettings({ darkMode: !settings.darkMode })}
            aria-label={settings.darkMode ? t.actions.lightMode : t.actions.darkMode}
            className="p-2 rounded-xl jk-btn-secondary cursor-pointer min-w-[38px] min-h-[38px] flex items-center justify-center"
          >
            {settings.darkMode ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Hidden 8-tap Developer Panel trigger */}
        <div className="pt-2 border-t border-[var(--jk-border-subtle)] text-[11px] text-[var(--jk-text-muted)]">
          <button
            type="button"
            onClick={handleSecretTap}
            className="text-left hover:text-[var(--jk-text-secondary)] transition-colors cursor-pointer select-none w-full"
          >
            <span className="block font-mono">{t.footer.version}</span>
            <span className="block">{t.footer.copyright}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--jk-canvas)] text-[var(--jk-text)] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 border-r border-[var(--jk-border)] bg-[var(--jk-surface)] sticky top-0 h-screen flex-col">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <button
            type="button"
            aria-label={t.actions.close}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/45 cursor-default"
          />
          <aside className="relative z-50 w-72 max-w-[85vw] bg-[var(--jk-surface)] border-r border-[var(--jk-border)] h-full">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-8 border-b border-[var(--jk-border)] bg-[var(--jk-surface)]/95 backdrop-blur-xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t.actions.menu}
              className="lg:hidden p-2 -ml-2 rounded-xl text-[var(--jk-text-secondary)] hover:bg-[var(--jk-surface-muted)] cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <span className="text-sm font-semibold text-[var(--jk-text)] truncate whitespace-nowrap">
              <span className="hidden sm:inline">{t.brand} / </span>
              {t.nav[section]}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={() => setMonetizationOpen(true)}
              className="hidden sm:inline-flex px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-white text-xs font-bold shadow-xs hover:brightness-110 transition cursor-pointer"
            >
              Monetizar
            </button>
            <button
              type="button"
              onClick={() =>
                updateSettings({
                  inferenceMode: settings.inferenceMode === 'fast' ? 'powerful' : 'fast',
                })
              }
              className="jk-btn-secondary px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {settings.inferenceMode === 'fast' ? t.modes.fast : t.modes.powerful}
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ darkMode: !settings.darkMode })}
              aria-label={settings.darkMode ? t.actions.lightMode : t.actions.darkMode}
              className="p-2 rounded-xl jk-btn-secondary cursor-pointer shrink-0"
            >
              {settings.darkMode ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-8">
          {/* Modern Rectangular Header Banner with 3 themes and custom device image upload */}
          <ModernHeaderBanner
            locale={settings.locale}
            onOpenMonetization={() => setMonetizationOpen(true)}
            vaultFingerprint={vaultFingerprint}
          />
          <AnimatePresence mode="wait">
            <motion.div
              key={section}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {section === 'home' && (
                <HomeView
                  t={t}
                  inferenceMode={settings.inferenceMode}
                  onChangeMode={(mode) => updateSettings({ inferenceMode: mode })}
                  onLaunchOpenManus={(prompt) => {
                    setPendingPrompt(prompt);
                    setSection('openmanus');
                  }}
                  onOpenStudio={(studio) => {
                    setActiveStudio(studio);
                    setSection('studios');
                  }}
                  onOpenBrain={() => setSection('brain')}
                  memories={memories}
                  credits={credits}
                  vaultFingerprint={vaultFingerprint}
                />
              )}

              {section === 'openmanus' && (
                <OpenManusView
                  t={t}
                  settings={settings}
                  onUpdateSettings={updateSettings}
                  memories={memories}
                  runs={runs}
                  onRecordRun={handleRecordRun}
                  onLog={appendLog}
                  initialPrompt={pendingPrompt}
                  onConsumeInitialPrompt={() => setPendingPrompt('')}
                />
              )}

              {section === 'studios' && (
                <StudiosView
                  t={t}
                  settings={settings}
                  activeStudio={activeStudio}
                  onSelectStudio={setActiveStudio}
                  memories={memories}
                  savedContent={savedContent}
                  onSaveContent={(item) => setSavedContent((prev) => [item, ...prev])}
                  onDeleteContent={(id) =>
                    setSavedContent((prev) => prev.filter((c) => c.id !== id))
                  }
                  onSaveToBrain={(title, content, tags) => {
                    handleAddMemory({
                      layer: 'app',
                      kind: 'note',
                      title,
                      content,
                      tags,
                      source: 'Creator Studio',
                    });
                    showToast(`${t.actions.saveToBrain}: ${title}`);
                  }}
                  onConsumeCredits={handleConsumeCredits}
                  onLog={appendLog}
                />
              )}

              {section === 'brain' && (
                <BrainView
                  t={t}
                  memories={memories}
                  onAddMemory={handleAddMemory}
                  onDeleteMemory={handleDeleteMemory}
                  vaultFingerprint={vaultFingerprint}
                  onLog={appendLog}
                />
              )}

              {section === 'architecture' && (
                <ArchitectureView t={t} inferenceMode={settings.inferenceMode} />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Hidden Developer Panel */}
      <DevPanelModal
        open={devPanelOpen}
        onClose={() => setDevPanelOpen(false)}
        t={t}
        settings={settings}
        credits={credits}
        memories={memories}
        runs={runs}
        logs={logs}
        onClearLogs={() => setLogs([])}
        savedContent={savedContent}
        onDeleteContent={(id) =>
          setSavedContent((prev) => prev.filter((c) => c.id !== id))
        }
        users={devUsers}
        onUpdateUsers={setDevUsers}
        plans={devPlans}
        onUpdatePlans={setDevPlans}
        vaultFingerprint={vaultFingerprint}
        onRotateKey={handleRotateKey}
        onRestoreBackup={handleRestoreBackup}
        onLog={appendLog}
      />

      {/* Gumroad & Commercial Monetization Modal */}
      <MonetizationModal
        open={monetizationOpen}
        onClose={() => setMonetizationOpen(false)}
        onShowToast={showToast}
      />

      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 jk-card px-4 py-2.5 text-xs font-medium shadow-lg"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}

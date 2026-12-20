export type Locale = 'es' | 'en' | 'zh';
export type ThemeId = 'classic' | 'pastel' | 'midnight';
export type InferenceMode = 'fast' | 'powerful';
export type VerificationStatus = 'verified' | 'pending' | 'unimplemented';

export type NavSection = 'home' | 'openmanus' | 'studios' | 'brain' | 'architecture';

export type BrainLayer = 'user' | 'project' | 'app' | 'global';
export type BrainRecordKind =
  | 'objective'
  | 'decision'
  | 'error'
  | 'solution'
  | 'improvement'
  | 'risk'
  | 'metric'
  | 'note';

export interface BrainMemory {
  id: string;
  layer: BrainLayer;
  kind: BrainRecordKind;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  source: string;
  encrypted: boolean;
  relationIds?: string[];
}

export interface AgentDefinition {
  id: string;
  name: string;
  role: { es: string; en: string; zh: string };
  specialty: { es: string; en: string; zh: string };
  defaultTier: 'local' | 'economy' | 'premium';
  status: VerificationStatus;
}

export interface ProposalScore {
  security: number;
  scalability: number;
  cost: number;
  automation: number;
  maintenance: number;
  independence: number;
  profitability: number;
  strategicValue: number;
  global: number;
}

export interface AuditChecklist {
  works: boolean;
  implemented: boolean;
  connected: boolean;
  tested: boolean;
  notSimulated: boolean;
  noRegressions: boolean;
}

export interface OpenManusPhase {
  phase: 'analysis' | 'planning' | 'execution' | 'validation' | 'memorization';
  title: string;
  agent: string;
  output: string;
  status: 'done' | 'running' | 'error';
}

export interface OpenManusRun {
  id: string;
  prompt: string;
  requestedMode: InferenceMode;
  effectiveMode: InferenceMode;
  autoDowngraded: boolean;
  modelUsed: string;
  creditsUsed: number;
  creditsSaved: number;
  brainHits: number;
  createdAt: string;
  selectedAgents: string[];
  phases: OpenManusPhase[];
  finalConsensus: string;
  contradictions: string[];
  improvements: string[];
  scores: ProposalScore;
  audit: AuditChecklist;
  latencyMs: number;
}

export type StudioId =
  | 'content'
  | 'news'
  | 'social'
  | 'youtube'
  | 'voice'
  | 'image'
  | 'video'
  | 'repurpose'
  | 'trends'
  | 'conflicts';

export interface SavedContentItem {
  id: string;
  studio: StudioId;
  title: string;
  summary: string;
  body: string;
  mode: InferenceMode;
  modelUsed: string;
  createdAt: string;
  language: Locale;
}

export interface SystemLog {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'security';
  module: string;
  message: string;
}

export interface CreditState {
  balance: number;
  totalSpent: number;
  totalSavedByBrain: number;
  localFirstRatio: number;
  callsCount: number;
}

export interface DevUser {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Architect' | 'Creator' | 'Auditor';
  plan: 'Free Local' | 'Creator Pro' | 'Enterprise HK';
  active: boolean;
  lastActive: string;
}

export interface DevSubscriptionPlan {
  id: string;
  name: string;
  audience: string;
  monthlyUsd: number;
  creditsIncluded: number;
  localModels: boolean;
  encryptedSync: boolean;
  activeSubscribers: number;
}

export interface ModelCandidate {
  id: string;
  name: string;
  family: string;
  tier: 'local' | 'economy' | 'premium';
  runtime: string;
  minRamGb: number;
  maxContextK: number;
  costPer1MTokensUsd: number;
  speedScore: number;
  qualityScore: number;
  status: VerificationStatus;
}

export interface TcoScenario {
  label: 'low' | 'medium' | 'high';
  initialUsd: number;
  monthlyUsd: number;
  annualUsd: number;
  perUserMonthlyUsd: number;
  hiddenCostsUsd: number;
  criticalDependencies: string[];
}

export interface AppSettings {
  locale: Locale;
  theme: ThemeId;
  darkMode: boolean;
  inferenceMode: InferenceMode;
  localFirstEnabled: boolean;
  autoMemorize: boolean;
  deviceRamGb: number;
  ecosystemMode: boolean;
  hongKongMode: boolean;
  educationMode: boolean;
}

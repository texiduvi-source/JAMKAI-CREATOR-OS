import type {
  BrainLayer,
  BrainMemory,
  InferenceMode,
  ModelCandidate,
  ProposalScore,
  TcoScenario,
} from '../types';

export interface ComplexityAssessment {
  effectiveMode: InferenceMode;
  autoDowngraded: boolean;
  score: number;
  reason: string;
}

const COMPLEX_KEYWORDS = [
  'arquitectura',
  'architecture',
  'multiagente',
  'multi-agent',
  'auditoria',
  'audit',
  'estrategia',
  'strategy',
  'roadmap',
  'comparar',
  'compare',
  'analizar',
  'analyze',
  'profundo',
  'deep',
  'seguridad',
  'security',
  'cifrado',
  'encryption',
  'hong kong',
  'fiscal',
  'tco',
  'coste',
  'cost',
  'repurpose',
  'guion',
  'script',
  'storyboard',
  'ebook',
  'curso',
  'course',
  'conflicto',
  'conflict',
  'marca',
  'trademark',
  'debate',
  'consenso',
  'optimizar',
  'optimize',
  'sistema',
  'system',
  'snapdragon',
  '代码',
  '架构',
  '分析',
  '策略',
  '安全',
  '对比',
  '脚本',
];

/**
 * Dual Inference Rule:
 * - Fast mode stays fast.
 * - Powerful mode automatically downgrades simple tasks to fast mode
 *   to save credits and latency, keeping full power for complex tasks.
 */
export function assessTaskComplexity(
  prompt: string,
  requestedMode: InferenceMode
): ComplexityAssessment {
  const cleaned = prompt.trim();
  const wordCount = cleaned.length === 0 ? 0 : cleaned.split(/\s+/).length;
  const lower = cleaned.toLowerCase();

  let score = 0;
  if (wordCount >= 18) score += 2;
  else if (wordCount >= 10) score += 1;

  if (cleaned.length >= 160) score += 1;
  if ((cleaned.match(/[,;:\n?¿]/g) ?? []).length >= 3) score += 1;

  let keywordHits = 0;
  for (const kw of COMPLEX_KEYWORDS) {
    if (lower.includes(kw)) keywordHits += 1;
  }
  score += Math.min(keywordHits, 4);

  const isSimple = score < 2 && wordCount < 14;

  if (requestedMode === 'fast') {
    return {
      effectiveMode: 'fast',
      autoDowngraded: false,
      score,
      reason: 'user_selected_fast',
    };
  }

  if (isSimple) {
    return {
      effectiveMode: 'fast',
      autoDowngraded: true,
      score,
      reason: 'simple_task_auto_fast',
    };
  }

  return {
    effectiveMode: 'powerful',
    autoDowngraded: false,
    score,
    reason: 'complex_task_full_power',
  };
}

export const MODEL_CATALOG: ModelCandidate[] = [
  {
    id: 'phi-4-mini-q4',
    name: 'Phi-4 Mini 3.8B (Q4_K_M)',
    family: 'Phi',
    tier: 'local',
    runtime: 'llama.cpp / GGUF',
    minRamGb: 6,
    maxContextK: 32,
    costPer1MTokensUsd: 0,
    speedScore: 96,
    qualityScore: 71,
    status: 'pending',
  },
  {
    id: 'gemma-3-4b-q4',
    name: 'Gemma 3 4B IT (GGUF)',
    family: 'Gemma',
    tier: 'local',
    runtime: 'llama.cpp / MLC',
    minRamGb: 8,
    maxContextK: 128,
    costPer1MTokensUsd: 0,
    speedScore: 91,
    qualityScore: 78,
    status: 'pending',
  },
  {
    id: 'qwen-2.5-7b-q4',
    name: 'Qwen 2.5 7B Instruct (Q4_K_M)',
    family: 'Qwen',
    tier: 'local',
    runtime: 'Ollama / llama.cpp',
    minRamGb: 12,
    maxContextK: 128,
    costPer1MTokensUsd: 0,
    speedScore: 84,
    qualityScore: 83,
    status: 'pending',
  },
  {
    id: 'llama-3.2-8b-mlc',
    name: 'Llama 3.2 8B (MLC NPU)',
    family: 'Llama',
    tier: 'local',
    runtime: 'MLC / Hexagon NPU',
    minRamGb: 12,
    maxContextK: 128,
    costPer1MTokensUsd: 0,
    speedScore: 82,
    qualityScore: 82,
    status: 'pending',
  },
  {
    id: 'mistral-nemo-12b',
    name: 'Mistral Nemo 12B (Q4_0)',
    family: 'Mistral',
    tier: 'local',
    runtime: 'llama.cpp / Ollama',
    minRamGb: 16,
    maxContextK: 128,
    costPer1MTokensUsd: 0,
    speedScore: 72,
    qualityScore: 86,
    status: 'pending',
  },
  {
    id: 'gemini-3.1-flash-lite',
    name: 'Gemini 3.1 Flash Lite',
    family: 'Gemini',
    tier: 'economy',
    runtime: 'Server Proxy / API',
    minRamGb: 2,
    maxContextK: 1000,
    costPer1MTokensUsd: 0.08,
    speedScore: 97,
    qualityScore: 84,
    status: 'verified',
  },
  {
    id: 'deepseek-chat',
    name: 'DeepSeek V3',
    family: 'DeepSeek',
    tier: 'economy',
    runtime: 'OpenRouter / API',
    minRamGb: 2,
    maxContextK: 128,
    costPer1MTokensUsd: 0.27,
    speedScore: 80,
    qualityScore: 89,
    status: 'unimplemented',
  },
  {
    id: 'groq-llama-70b',
    name: 'Groq Llama 3.3 70B',
    family: 'Groq',
    tier: 'economy',
    runtime: 'Groq LPU API',
    minRamGb: 2,
    maxContextK: 128,
    costPer1MTokensUsd: 0.59,
    speedScore: 99,
    qualityScore: 88,
    status: 'unimplemented',
  },
  {
    id: 'gemini-4-hydrogen',
    name: 'Gemini 4 Flash (Hydrogen)',
    family: 'Gemini',
    tier: 'economy',
    runtime: 'Server Proxy / API',
    minRamGb: 2,
    maxContextK: 1000,
    costPer1MTokensUsd: 0.15,
    speedScore: 93,
    qualityScore: 94,
    status: 'verified',
  },
  {
    id: 'together-qwen-72b',
    name: 'Together Qwen 72B',
    family: 'Together',
    tier: 'economy',
    runtime: 'Together API',
    minRamGb: 2,
    maxContextK: 128,
    costPer1MTokensUsd: 0.88,
    speedScore: 85,
    qualityScore: 90,
    status: 'unimplemented',
  },
  {
    id: 'claude-sonnet',
    name: 'Claude Sonnet (Fallback)',
    family: 'Claude',
    tier: 'premium',
    runtime: 'Anthropic API',
    minRamGb: 2,
    maxContextK: 200,
    costPer1MTokensUsd: 3.0,
    speedScore: 76,
    qualityScore: 96,
    status: 'unimplemented',
  },
  {
    id: 'openai-flagship',
    name: 'OpenAI GPT Flagship (Fallback)',
    family: 'OpenAI',
    tier: 'premium',
    runtime: 'OpenAI API',
    minRamGb: 2,
    maxContextK: 256,
    costPer1MTokensUsd: 2.5,
    speedScore: 78,
    qualityScore: 95,
    status: 'unimplemented',
  },
];

export interface RouteRequest {
  availableRamGb: number;
  requiredContextK: number;
  mode: InferenceMode;
  preferLocal: boolean;
  onlyVerifiedWebRuntime?: boolean;
}

export function selectOptimalModel(req: RouteRequest): {
  selected: ModelCandidate;
  fallbackChain: ModelCandidate[];
  ruleApplied: 'local_first' | 'economy_second' | 'premium_last';
} {
  const pool = req.onlyVerifiedWebRuntime
    ? MODEL_CATALOG.filter((m) => m.status === 'verified')
    : MODEL_CATALOG;

  const fitsContext = (m: ModelCandidate) => m.maxContextK >= req.requiredContextK;
  const fitsRam = (m: ModelCandidate) => m.minRamGb <= req.availableRamGb;

  const scoreModel = (m: ModelCandidate) =>
    req.mode === 'fast'
      ? m.speedScore * 0.65 + m.qualityScore * 0.35 - m.costPer1MTokensUsd * 5
      : m.qualityScore * 0.7 + m.speedScore * 0.25 - m.costPer1MTokensUsd * 2;

  const localCandidates = pool
    .filter((m) => m.tier === 'local' && fitsContext(m) && fitsRam(m))
    .sort((a, b) => scoreModel(b) - scoreModel(a));

  const economyCandidates = pool
    .filter((m) => m.tier === 'economy' && fitsContext(m))
    .sort((a, b) => scoreModel(b) - scoreModel(a));

  const premiumCandidates = pool
    .filter((m) => m.tier === 'premium' && fitsContext(m))
    .sort((a, b) => scoreModel(b) - scoreModel(a));

  if (req.preferLocal && localCandidates.length > 0 && req.mode === 'fast') {
    const [selected, ...restLocal] = localCandidates;
    return {
      selected,
      fallbackChain: [...restLocal, ...economyCandidates, ...premiumCandidates].slice(0, 4),
      ruleApplied: 'local_first',
    };
  }

  if (req.preferLocal && localCandidates.length > 0 && req.availableRamGb >= 12 && req.requiredContextK <= 128) {
    const [selected, ...restLocal] = localCandidates;
    return {
      selected,
      fallbackChain: [...restLocal, ...economyCandidates, ...premiumCandidates].slice(0, 4),
      ruleApplied: 'local_first',
    };
  }

  if (economyCandidates.length > 0) {
    const [selected, ...restEconomy] = economyCandidates;
    return {
      selected,
      fallbackChain: [...restEconomy, ...localCandidates, ...premiumCandidates].slice(0, 4),
      ruleApplied: 'economy_second',
    };
  }

  const fallback = premiumCandidates[0] ?? pool[0] ?? MODEL_CATALOG[0];
  return {
    selected: fallback,
    fallbackChain: pool.filter((m) => m.id !== fallback.id).slice(0, 4),
    ruleApplied: 'premium_last',
  };
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9\u4e00-\u9fff]+/)
    .filter((t) => t.length >= 2);
}

export interface ScoredMemory {
  memory: BrainMemory;
  score: number;
  matchedTerms: string[];
}

export function searchBrainSemantic(
  memories: BrainMemory[],
  query: string,
  layerFilter: BrainLayer | 'all' = 'all'
): ScoredMemory[] {
  const filtered =
    layerFilter === 'all' ? memories : memories.filter((m) => m.layer === layerFilter);
  const queryTokens = Array.from(new Set(tokenize(query)));

  if (queryTokens.length === 0) {
    return filtered.map((memory) => ({ memory, score: 1, matchedTerms: [] }));
  }

  const scored: ScoredMemory[] = [];
  for (const memory of filtered) {
    const titleTokens = new Set(tokenize(memory.title));
    const tagTokens = new Set(memory.tags.flatMap(tokenize));
    const bodyTokens = new Set(tokenize(memory.content));

    let score = 0;
    const matchedTerms: string[] = [];

    for (const qt of queryTokens) {
      let matched = false;
      if (titleTokens.has(qt)) {
        score += 3;
        matched = true;
      }
      if (tagTokens.has(qt)) {
        score += 2.5;
        matched = true;
      }
      if (bodyTokens.has(qt)) {
        score += 1;
        matched = true;
      } else {
        // Substring fallback for morphological variants
        for (const bt of bodyTokens) {
          if (bt.startsWith(qt) || (qt.length >= 4 && bt.includes(qt))) {
            score += 0.6;
            matched = true;
            break;
          }
        }
      }
      if (matched) matchedTerms.push(qt);
    }

    if (score > 0) {
      const normalized = Number(
        Math.min(1, score / (queryTokens.length * 3.5)).toFixed(2)
      );
      scored.push({ memory, score: normalized, matchedTerms });
    }
  }

  return scored.sort((a, b) => b.score - a.score);
}

export function findRelatedMemories(
  target: BrainMemory,
  allMemories: BrainMemory[],
  limit = 3
): BrainMemory[] {
  const targetTokens = new Set([
    ...tokenize(target.title),
    ...target.tags.flatMap(tokenize),
  ]);
  if (targetTokens.size === 0) return [];

  return allMemories
    .filter((m) => m.id !== target.id)
    .map((m) => {
      const mTokens = new Set([...tokenize(m.title), ...m.tags.flatMap(tokenize)]);
      let overlap = 0;
      for (const t of targetTokens) {
        if (mTokens.has(t)) overlap += 1;
      }
      if (m.layer === target.layer) overlap += 0.25;
      return { memory: m, overlap };
    })
    .filter((x) => x.overlap >= 1)
    .sort((a, b) => b.overlap - a.overlap)
    .slice(0, limit)
    .map((x) => x.memory);
}

export function calculateGlobalScore(
  raw: Omit<ProposalScore, 'global'>
): ProposalScore {
  const clamp = (n: number) => Math.max(0, Math.min(10, Number(n) || 0));
  const cleaned = {
    security: clamp(raw.security),
    scalability: clamp(raw.scalability),
    cost: clamp(raw.cost),
    automation: clamp(raw.automation),
    maintenance: clamp(raw.maintenance),
    independence: clamp(raw.independence),
    profitability: clamp(raw.profitability),
    strategicValue: clamp(raw.strategicValue),
  };
  const values = Object.values(cleaned);
  const avg = values.reduce((acc, v) => acc + v, 0) / values.length;
  return {
    ...cleaned,
    global: Number(avg.toFixed(1)),
  };
}

export function estimateCreditCost(
  effectiveMode: InferenceMode,
  promptChars: number,
  brainHits: number
): { creditsUsed: number; creditsSaved: number } {
  const base = effectiveMode === 'fast' ? 1 : 4;
  const sizeFactor = Math.max(0, Math.floor(promptChars / 500));
  const rawCost = base + sizeFactor;
  const reuseDiscount = Math.min(Math.floor(brainHits * 0.5), Math.max(0, rawCost - 1));
  const creditsUsed = Math.max(1, rawCost - reuseDiscount);
  const premiumBaseline = effectiveMode === 'fast' ? 5 : 9;
  const creditsSaved = Math.max(0, premiumBaseline - creditsUsed);
  return { creditsUsed, creditsSaved };
}

export interface TcoInputs {
  activeUsers: number;
  dailyTasksPerUser: number;
  localOffloadPct: number; // 0..100
  includeCloudSync: boolean;
}

export function calculateRealTCO(inputs: TcoInputs): TcoScenario[] {
  const users = Math.max(1, Math.round(inputs.activeUsers));
  const tasksPerMonth = users * Math.max(1, inputs.dailyTasksPerUser) * 30;
  const offload = Math.max(0, Math.min(100, inputs.localOffloadPct)) / 100;
  const cloudTasks = tasksPerMonth * (1 - offload);

  const buildScenario = (
    label: 'low' | 'medium' | 'high',
    initialUsd: number,
    costPer1kCloudTasks: number,
    infraBaseUsd: number,
    hiddenPct: number,
    deps: string[]
  ): TcoScenario => {
    const syncCost = inputs.includeCloudSync ? users * (label === 'low' ? 0.04 : label === 'medium' ? 0.12 : 0.28) : 0;
    const apiCost = (cloudTasks / 1000) * costPer1kCloudTasks;
    const subtotal = infraBaseUsd + apiCost + syncCost;
    const hiddenCostsUsd = Math.round(subtotal * hiddenPct);
    const monthlyUsd = Math.round(subtotal + hiddenCostsUsd);
    return {
      label,
      initialUsd,
      monthlyUsd,
      annualUsd: initialUsd + monthlyUsd * 12,
      perUserMonthlyUsd: Number((monthlyUsd / users).toFixed(2)),
      hiddenCostsUsd,
      criticalDependencies: deps,
    };
  };

  return [
    buildScenario(
      'low',
      1800,
      0.35,
      25,
      0.12,
      ['Android Play Console', 'Local GGUF weights (MIT/Apache)', 'Gemini Flash Lite fallback']
    ),
    buildScenario(
      'medium',
      9500,
      1.15,
      190,
      0.18,
      ['Multi-API Router (Gemini/DeepSeek)', 'Encrypted Sync Storage', 'CI/CD & Crash Telemetry']
    ),
    buildScenario(
      'high',
      38000,
      4.8,
      1150,
      0.26,
      ['Premium APIs (Claude/OpenAI)', 'Multi-region HK/EU Backup', 'SOC2 / Legal Audit & Support']
    ),
  ];
}

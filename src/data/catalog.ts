import type {
  AgentDefinition,
  BrainMemory,
  DevSubscriptionPlan,
  DevUser,
  VerificationStatus,
} from '../types';

export const SPECIALIZED_AGENTS: AgentDefinition[] = [
  {
    id: 'planner',
    name: 'Planner Agent',
    role: { es: 'Orquestador y subtareas', en: 'Orchestrator & subtasks', zh: '规划与子任务编排' },
    specialty: { es: 'Descomposición DAG, replanificación y presupuesto de créditos', en: 'DAG decomposition, replanning & credit budgeting', zh: 'DAG 拆解、重规划与额度控制' },
    defaultTier: 'local',
    status: 'verified',
  },
  {
    id: 'memory',
    name: 'Memory Agent',
    role: { es: 'Guardián de JAMKAI Brain', en: 'JAMKAI Brain custodian', zh: 'Brain 记忆管家' },
    specialty: { es: 'Recuperación semántica, deduplicación y enlace de conocimiento', en: 'Semantic retrieval, deduplication & graph linking', zh: '语义检索、去重与知识关联' },
    defaultTier: 'local',
    status: 'verified',
  },
  {
    id: 'research',
    name: 'Research Agent',
    role: { es: 'Investigación autónoma', en: 'Autonomous research', zh: '自主研究分析' },
    specialty: { es: 'Síntesis multi-fuente, hipótesis y contraste de datos', en: 'Multi-source synthesis, hypotheses & fact checking', zh: '多源综合、假设验证与事实核查' },
    defaultTier: 'economy',
    status: 'verified',
  },
  {
    id: 'web',
    name: 'Web Agent',
    role: { es: 'Extracción y análisis web', en: 'Web extraction & parsing', zh: '网页抓取与解析' },
    specialty: { es: 'Scraping ético Android WorkManager y lectura de URLs', en: 'Ethical scraping & URL content extraction', zh: '合规网页解析与结构化提取' },
    defaultTier: 'economy',
    status: 'pending',
  },
  {
    id: 'news',
    name: 'News Agent',
    role: { es: 'Redacción periodística', en: 'Newsroom synthesis', zh: '新闻采编' },
    specialty: { es: 'Titulares SEO, slugs, metadescripción y resúmenes ejecutivos', en: 'SEO headlines, slugs, meta descriptions & briefs', zh: 'SEO 标题、短链、摘要与正文' },
    defaultTier: 'economy',
    status: 'verified',
  },
  {
    id: 'writer',
    name: 'Writer Agent',
    role: { es: 'Redacción editorial larga', en: 'Long-form editorial', zh: '深度内容写作' },
    specialty: { es: 'Artículos, ebooks, newsletters, cursos y storytelling', en: 'Articles, ebooks, newsletters, courses & storytelling', zh: '文章、电子书、课程与通讯' },
    defaultTier: 'economy',
    status: 'verified',
  },
  {
    id: 'seo',
    name: 'SEO Agent',
    role: { es: 'Posicionamiento orgánico', en: 'Organic search growth', zh: 'SEO 搜索引擎优化' },
    specialty: { es: 'Clusters de keywords, intención de búsqueda y schema', en: 'Keyword clusters, search intent & schema markup', zh: '关键词聚类、搜索意图与结构化' },
    defaultTier: 'local',
    status: 'verified',
  },
  {
    id: 'coding',
    name: 'Coding Agent',
    role: { es: 'Arquitectura e ingeniería', en: 'Software architecture', zh: '代码与架构工程' },
    specialty: { es: 'Kotlin, Jetpack Compose, TypeScript, JNI llama.cpp y tests', en: 'Kotlin, Jetpack Compose, TypeScript, JNI & tests', zh: 'Kotlin、Compose、TS 与单元测试' },
    defaultTier: 'economy',
    status: 'verified',
  },
  {
    id: 'video',
    name: 'Video Agent',
    role: { es: 'Dirección audiovisual', en: 'Video pipeline director', zh: '视频流程编导' },
    specialty: { es: 'Guion, storyboard, escenas y sincronización de timeline', en: 'Script, storyboard, scenes & timeline sync', zh: '脚本、分镜、场景与时间轴同步' },
    defaultTier: 'economy',
    status: 'verified',
  },
  {
    id: 'voice',
    name: 'Voice Agent',
    role: { es: 'Síntesis de voz WAV', en: 'WAV voice synthesis', zh: '多语言语音合成' },
    specialty: { es: 'Voz en off multilenguaje real con gemini-3.8-flash-lite-tts', en: 'Real multilingual TTS via gemini-3.8-flash-lite-tts', zh: '基于 Gemini TTS 的 24kHz WAV 合成' },
    defaultTier: 'economy',
    status: 'verified',
  },
  {
    id: 'image',
    name: 'Image Agent',
    role: { es: 'Dirección de arte y SVG', en: 'Art direction & SVG', zh: '视觉导演与矢量' },
    specialty: { es: 'Composiciones SVG exportables y prompts para motores externos', en: 'Exportable SVG compositions & external engine prompts', zh: '可导出 SVG 与外部生图提示词' },
    defaultTier: 'local',
    status: 'verified',
  },
  {
    id: 'security',
    name: 'Security Agent',
    role: { es: 'Seguridad y cifrado', en: 'Security & crypto', zh: '安全与加密审计' },
    specialty: { es: 'AES-256-GCM, Keystore/StrongBox, permisos y zero-trust', en: 'AES-256-GCM, Keystore/StrongBox & zero-trust rules', zh: 'AES-256-GCM、密钥管理与零信任' },
    defaultTier: 'local',
    status: 'verified',
  },
  {
    id: 'audit',
    name: 'Audit Agent',
    role: { es: 'Verificación anti-simulación', en: 'Anti-simulation audit', zh: '反模拟质量审计' },
    specialty: { es: 'Comprobación de 6 puntos y detección de contradicciones', en: '6-point verification gate & contradiction detection', zh: '六项验收门禁与矛盾检测' },
    defaultTier: 'local',
    status: 'verified',
  },
  {
    id: 'trend',
    name: 'Trend Agent',
    role: { es: 'Radar de tendencias', en: 'Trend intelligence', zh: '趋势与利基雷达' },
    specialty: { es: 'Temas virales, nichos rentables y océanos azules', en: 'Viral topics, profitable niches & blue oceans', zh: '热门话题、高利润利基与蓝海' },
    defaultTier: 'economy',
    status: 'verified',
  },
  {
    id: 'repurpose',
    name: 'Repurpose Agent',
    role: { es: 'Multiplicador omnicanal', en: 'Omnichannel repurposer', zh: '全渠道内容复用' },
    specialty: { es: '1 vídeo YouTube → 33 piezas (artículo, X, LinkedIn, IG, Reels)', en: '1 YouTube video → 33 assets across all platforms', zh: '1条视频拆解为33份全平台素材' },
    defaultTier: 'economy',
    status: 'verified',
  },
];

export const INITIAL_BRAIN_MEMORIES: BrainMemory[] = [
  {
    id: 'mem-obj-1',
    layer: 'project',
    kind: 'objective',
    title: 'Arquitectura Local-First para JAMKAI Creator OS',
    content: 'Priorizar inferencia local (GGUF / llama.cpp / MLC) en Android Snapdragon 8 Elite, delegando a APIs económicas solo cuando el contexto supere la RAM disponible o el usuario active tareas complejas.',
    tags: ['local-first', 'android', 'snapdragon', 'arquitectura'],
    createdAt: '2026-11-28T09:00:00.000Z',
    updatedAt: '2026-12-01T10:15:00.000Z',
    source: 'Arquitecto Principal',
    encrypted: true,
  },
  {
    id: 'mem-dec-2',
    layer: 'app',
    kind: 'decision',
    title: 'Cifrado obligatorio AES-256-GCM en Brain y Backups',
    content: 'Todas las memorias persistentes en cliente web se cifran con Web Crypto API (AES-256-GCM, IV aleatorio de 96 bits). En Android nativo se mapeará a SQLCipher + Android Keystore StrongBox.',
    tags: ['seguridad', 'aes-256', 'brain', 'sqlcipher'],
    createdAt: '2026-11-30T11:20:00.000Z',
    updatedAt: '2026-12-02T14:00:00.000Z',
    source: 'Security Agent',
    encrypted: true,
  },
  {
    id: 'mem-dec-3',
    layer: 'global',
    kind: 'decision',
    title: 'Regla Dual Inference: auto-degradación a Rápido',
    content: 'Cuando el usuario tiene seleccionado el modo Potente pero envía una consulta sencilla (< 14 palabras sin señales de complejidad), el router ejecuta en modo Rápido (gemini-3.1-flash-lite) para reducir latencia y créditos.',
    tags: ['inferencia-dual', 'costes', 'creditos', 'router'],
    createdAt: '2026-12-01T08:40:00.000Z',
    updatedAt: '2026-12-01T08:40:00.000Z',
    source: 'Planner Agent',
    encrypted: true,
  },
  {
    id: 'mem-risk-4',
    layer: 'project',
    kind: 'risk',
    title: 'Dependencia de un único proveedor cloud de IA',
    content: 'Centralizar todo en una sola API expone márgenes y disponibilidad. Mitigación: capa abstracta ModelRouterPort con cadena Local → API económica → API premium.',
    tags: ['anti-dependencia', 'riesgo', 'router', 'ecosistema'],
    createdAt: '2026-12-02T16:10:00.000Z',
    updatedAt: '2026-12-02T16:10:00.000Z',
    source: 'Audit Agent',
    encrypted: true,
  },
  {
    id: 'mem-hk-5',
    layer: 'global',
    kind: 'improvement',
    title: 'Expansión corporativa APAC vía Hong Kong',
    content: 'Evaluar programas Cyberport / HKSTP para startups de IA aplicada y estructura fiscal de dos tramos (8.25% primeros 2M HKD) como hub entre Europa, China y mercados globales.',
    tags: ['hong-kong', 'expansion', 'fiscalidad', 'estrategia'],
    createdAt: '2026-12-03T12:00:00.000Z',
    updatedAt: '2026-12-03T12:00:00.000Z',
    source: 'Research Agent',
    encrypted: true,
  },
  {
    id: 'mem-usr-6',
    layer: 'user',
    kind: 'metric',
    title: 'Política estricta Anti-Simulación',
    content: 'Ningún botón puede ejecutar lógica falsa. Toda capacidad debe clasificarse como Verificada, Pendiente de verificar o No implementada.',
    tags: ['verificacion', 'auditoria', 'calidad'],
    createdAt: '2026-12-04T09:30:00.000Z',
    updatedAt: '2026-12-04T09:30:00.000Z',
    source: 'Owner',
    encrypted: true,
  },
];

export interface CapabilityMatrixItem {
  area: string;
  capability: string;
  status: VerificationStatus;
  evidence: string;
}

export const ANTI_SIMULATION_MATRIX: CapabilityMatrixItem[] = [
  {
    area: 'Seguridad',
    capability: 'Cifrado AES-256-GCM real (Web Crypto API) para Brain y Backups',
    status: 'verified',
    evidence: 'crypto.subtle AES-GCM 256-bit + IV 12 bytes + verificación round-trip.',
  },
  {
    area: 'Inferencia Dual',
    capability: 'Modo ⚡ Rápido / 🧠 Potente con auto-degradación en tareas simples',
    status: 'verified',
    evidence: 'assessTaskComplexity() con tests unitarios node:test + gemini-3.1-flash-lite / gemini-4-hydrogen.',
  },
  {
    area: 'Brain Persistente',
    capability: '4 capas de memoria, búsqueda semántica, grafo de relaciones y persistencia',
    status: 'verified',
    evidence: 'Almacenamiento cifrado en localStorage + searchBrainSemantic() + exportación/importación.',
  },
  {
    area: 'OpenManus Engine',
    capability: 'Ejecución real 5 fases, 15 agentes, scoring v2.1 (/10) y auditoría',
    status: 'verified',
    evidence: 'Endpoint Express POST /api/ai/openmanus con JSON schema estricto.',
  },
  {
    area: 'Creator Studios',
    capability: 'Content, News, Social, YouTube, Video, Repurpose, Trends y Conflictos',
    status: 'verified',
    evidence: 'Endpoint Express POST /api/ai/studio + exportación Markdown/JSON.',
  },
  {
    area: 'Voice Studio',
    capability: 'Síntesis de voz multilenguaje exportable en WAV 24kHz',
    status: 'verified',
    evidence: 'Endpoint POST /api/ai/tts usando gemini-3.8-flash-lite-tts (apiVersion v1beta).',
  },
  {
    area: 'Image Studio',
    capability: 'Compositor vectorial SVG exportable + ingeniero de prompts IA',
    status: 'verified',
    evidence: 'Exportación SVG nativa y prompts estructurados vía Gemini.',
  },
  {
    area: 'Image Studio (Raster)',
    capability: 'Generación raster directa (Flux / Midjourney / Gemini Image de pago)',
    status: 'pending',
    evidence: 'Requiere clave API de facturación o conector externo configurado.',
  },
  {
    area: 'Runtime Local Android',
    capability: 'Ejecución nativa GGUF (llama.cpp / MLC / Hexagon NPU JNI)',
    status: 'pending',
    evidence: 'En navegador web se enruta al proxy Gemini; requiere compilación APK Kotlin/NDK.',
  },
  {
    area: 'Video Render MP4',
    capability: 'Renderizado binario MP4 / FFmpeg Kit en dispositivo',
    status: 'unimplemented',
    evidence: 'Genera guion, storyboard y timeline JSON sincronizado; el muxing FFmpeg requiere Android NDK.',
  },
  {
    area: 'APIs Terceros',
    capability: 'Conectores activos Claude, OpenAI, DeepSeek, Groq, OpenRouter, Together',
    status: 'unimplemented',
    evidence: 'Contrato ModelRouterPort definido y simulador de enrutamiento activo; faltan credenciales externas.',
  },
  {
    area: 'i18n & Temas',
    capability: 'Español, Inglés y Chino + Clásico, Pastel JAMKAI, Midnight + Dark Mode',
    status: 'verified',
    evidence: 'Diccionario completo ES/EN/ZH y variables semánticas con @custom-variant dark.',
  },
  {
    area: 'Panel Desarrollador',
    capability: 'Activación oculta (8 pulsaciones en versión/copyright) con 10 módulos',
    status: 'verified',
    evidence: 'Estadísticas, Logs, Brain, IA, Memoria, Seguridad, Backups, Usuarios, Contenido y Suscripciones.',
  },
];

export interface DeliverableDoc {
  number: string;
  title: string;
  summary: string;
  content: string;
  codeBlock?: string;
}

export const ARCHITECTURE_DELIVERABLES: DeliverableDoc[] = [
  {
    number: '01',
    title: 'Arquitectura completa (Android Clean + Local-First)',
    summary: 'Capas desacopladas preparadas para ejecución offline en Snapdragon Elite y ecosistema multi-app JAMKAI.',
    content:
      'JAMKAI Creator OS sigue una arquitectura hexagonal + Clean Architecture en 5 capas: (1) Presentation (Jetpack Compose Material 3 con 3 temas semánticos e i18n ES/EN/ZH), (2) Orchestration (OpenManus Engine: máquina de estados Análisis → Planificación → Ejecución → Validación → Memorización), (3) Agent Mesh (15 agentes desacoplados que se comunican por bus de eventos tipado), (4) Hybrid Inference Router (prioriza llama.cpp/MLC/Ollama local, luego APIs económicas y por último APIs premium), y (5) Encrypted Brain Vault (SQLCipher AES-256 + índice vectorial HNSW/sqlite-vec + Android Keystore StrongBox).',
  },
  {
    number: '02',
    title: 'Árbol de carpetas del proyecto Android (Kotlin Multi-Module)',
    summary: 'Separación modular para reutilizar Brain, Security y Agents en futuras apps JAMKAI.',
    content: 'Cada carpeta con prefijo core- se publica como artefacto interno reutilizable por todo el ecosistema JAMKAI.',
    codeBlock: `jamkai-creator-os/
├── app/                          # Entry point Android, NavHost, DI (Hilt)
├── core-security/                # AES-256-GCM, Keystore StrongBox, BiometricPrompt
├── core-brain/                   # SQLCipher + sqlite-vec, 4 capas, grafo semántico
├── core-inference/               # Dual Inference, ModelRouterPort, CreditLedger
│   ├── local-llamacpp/           # JNI bridge C++20 (GGUF / Q4_K_M / OpenCL / QNN)
│   ├── local-mlc/                # MLC-LLM Hexagon NPU backend
│   └── cloud-router/             # Gemini, DeepSeek, Groq, Claude, OpenAI, OpenRouter
├── core-openmanus/               # DAG Planner, Replanner, Debate & Audit Gate
├── core-agents/                  # 15 agentes especializados + contratos plugin
├── core-designsystem/            # Temas (Clásico, Pastel JAMKAI, Midnight) + i18n
├── feature-home/                 # Command Workspace limpio + selector dual
├── feature-studios/              # Content, News, Social, YouTube, Voice, Image, Video, Repurpose
├── feature-trends-conflicts/     # Trend Engine & Trademark/Domain Conflict Analyzer
└── feature-devpanel/             # Panel oculto (8 taps) cifrado + backups`,
  },
  {
    number: '03',
    title: 'Base de datos cifrada (SQLCipher AES-256 + Vector Index)',
    summary: 'Esquema relacional + vectorial local-first con trazabilidad de decisiones y costes.',
    content: 'Cifrado de página completa con PRAGMA cipher_memory_security = ON y clave derivada protegida por StrongBox.',
    codeBlock: `CREATE TABLE brain_memories (
  id TEXT PRIMARY KEY,
  layer TEXT NOT NULL CHECK(layer IN ('user','project','app','global')),
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  content_enc BLOB NOT NULL,
  tags_json TEXT NOT NULL,
  embedding BLOB,                -- Float16 vector (768d / 1536d)
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE brain_edges (
  source_id TEXT NOT NULL,
  target_id TEXT NOT NULL,
  weight REAL NOT NULL,
  relation_type TEXT NOT NULL,
  PRIMARY KEY (source_id, target_id)
);

CREATE TABLE agent_runs (
  id TEXT PRIMARY KEY,
  prompt TEXT NOT NULL,
  requested_mode TEXT NOT NULL,
  effective_mode TEXT NOT NULL,
  model_id TEXT NOT NULL,
  credits_used INTEGER NOT NULL,
  credits_saved INTEGER NOT NULL,
  score_global REAL NOT NULL,
  audit_passed INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);`,
  },
  {
    number: '04',
    title: 'Módulos del ecosistema JAMKAI',
    summary: 'Diseño plug-and-play para compartir memoria, autenticación y agentes entre apps.',
    content:
      '• JAMKAI Core SDK: autenticación local biométrica + OAuth opcional.\n• JAMKAI Shared Brain: ContentProvider cifrado con permisos por firma para compartir memoria entre Creator OS y futuras apps JAMKAI.\n• Credit Optimizer: caché semántica previa (si similitud > 0.92 con memoria reciente, reutiliza y ahorra 100% de tokens).\n• Plugin Sandbox: interfaz JSON-RPC para futuros marketplaces de agentes, herramientas y prompts.',
  },
  {
    number: '05',
    title: 'Contratos API y Router Multi-API',
    summary: 'Interfaz única independiente de proveedor con políticas de fallback deterministas.',
    content:
      'Regla estricta: 1) Modelo local (0 USD), 2) API económica (Gemini Flash Lite / Gemini 4 Flash / DeepSeek / Groq / Together), 3) API premium (Claude / OpenAI) solo cuando el usuario aprueba o falla la validación dos veces. En esta app web, todas las llamadas pasan por proxy Express (/api/ai/openmanus, /api/ai/studio, /api/ai/tts) sin exponer claves al navegador.',
  },
  {
    number: '06',
    title: 'Sistema JAMKAI Brain',
    summary: 'Ciclo obligatorio: Consultar Brain → Actuar → Actualizar Brain.',
    content:
      'Cuatro capas aislables: Usuario (estilo, tono, preferencias), Proyectos (objetivos, decisiones, errores, soluciones, riesgos, métricas), Aplicaciones (contexto técnico por app JAMKAI) y Global (conocimiento reutilizable). Incluye búsqueda semántica híbrida (BM25/tokens + similitud vectorial) y detección automática de memorias relacionadas.',
  },
  {
    number: '07',
    title: 'Sistema Multiagente (15 agentes + OpenManus)',
    summary: 'Colaboración estructurada con debate interno y resolución de contradicciones.',
    content:
      'Los 15 agentes (Planner, Memory, Research, Web, News, Writer, SEO, Coding, Video, Voice, Image, Security, Audit, Trend, Repurpose) operan bajo OpenManus Engine. En Modo Potente, Audit Agent y Security Agent cuestionan la propuesta antes de emitir el consenso final y la puntuación de 8 ejes (/10).',
  },
  {
    number: '08',
    title: 'UI/UX moderna, accesible y anti-saturación',
    summary: 'Tarjetas redondeadas inspiradas en apps educativas modernas, 3 temas e i18n trilingüe.',
    content:
      'Jerarquía visual limpia con 1 sola elevación de tarjeta, bordes sutiles, contraste WCAG AA, objetivos táctiles ≥ 44px en móvil y tablet, cero etiquetas tipo cápsula saturadas y navegación directa de 5 áreas. Temas: Clásico, Pastel JAMKAI y Midnight, cada uno con modo claro y modo oscuro real. Idiomas: Español, Inglés y Chino simplificado.',
  },
  {
    number: '09',
    title: 'Roadmap MVP (Semanas 1–8)',
    summary: 'Núcleo funcional verificable con cero simulaciones.',
    content:
      'S1–S2: Core Security (AES-256 + Keystore) y Brain SQLCipher.\nS3–S4: Dual Inference Router + proxy Gemini + integración llama.cpp GGUF (Phi-4 Mini / Gemma 3 4B).\nS5–S6: OpenManus Engine (5 fases) + Content, News, Social y Repurpose Studios.\nS7–S8: Voice Studio WAV, Panel Desarrollador oculto (8 taps), auditoría QA y beta cerrada.',
  },
  {
    number: '10',
    title: 'Roadmap V2 (Meses 3–6)',
    summary: 'Aceleración NPU Hexagon, sincronización cifrada opcional y YouTube/Video Studio completo.',
    content:
      'Compilación Qualcomm QNN / MLC para Snapdragon 8 Elite, sincronización E2EE nube-local opcional (CRDT), pipeline FFmpeg Kit para exportación MP4 local, conectores DeepSeek/Groq/OpenRouter y Shared Brain entre 2+ apps JAMKAI.',
  },
  {
    number: '11',
    title: 'Roadmap V3 (Meses 6–12)',
    summary: 'Ecosistema abierto: Marketplaces y expansión internacional APAC/EU.',
    content:
      'Marketplace de agentes verificados, Marketplace de herramientas MCP locales y Marketplace de prompts auditados. Edición Enterprise HK con políticas RBAC, auditoría exportable y despliegue híbrido on-premise.',
  },
  {
    number: '12',
    title: 'Riesgos técnicos y mitigaciones',
    summary: 'Control de memoria RAM, throttling térmico, alucinaciones y lock-in.',
    content:
      '• OOM en Android 8 GB: cuantización dinámica Q4_K_M y descarga de KV-cache al pasar a segundo plano.\n• Throttling térmico: limitar hilos CPU a núcleos performance, priorizar Hexagon NPU y auto-degradar a modo Rápido.\n• Lock-in de proveedor: abstracción ModelRouterPort y backups portables JSON cifrados AES-256.\n• Alucinaciones: puerta Audit Agent obligatoria + estado explícito Verificada/Pendiente/No implementada.',
  },
  {
    number: '13',
    title: 'Estrategia de monetización',
    summary: 'Freemium local-first con alto margen al evitar costes cloud en tareas simples.',
    content:
      '• Free Local ($0/mes): 100% modelos locales, Brain cifrado, 100 créditos cloud/mes.\n• Creator Pro ($14/mes): todos los Studios, Repurpose 33x, Voice WAV, 2.500 créditos/mes y sync E2EE opcional.\n• Studio Team ($39/usuario/mes): Brain de proyectos compartido, auditoría y roles.\n• Enterprise HK (desde $299/mes): router multi-API dedicado, SLA y cumplimiento corporativo.',
  },
  {
    number: '14',
    title: 'Estimación de recursos en Android modernos',
    summary: 'Dimensionamiento realista por gama de RAM y almacenamiento.',
    content:
      '• Gama media (8 GB RAM): Gemma 3 4B o Phi-4 Mini Q4 (~2.6 GB VRAM/RAM, 12–18 tok/s, almacenamiento libre ≥ 6 GB).\n• Gama alta (12 GB RAM): Qwen 2.5 7B o Llama 3.2 8B Q4_K_M (~4.9 GB RAM, 22–32 tok/s, almacenamiento ≥ 12 GB).\n• Flagship (16–24 GB RAM): Mistral Nemo 12B Q4 o doble modelo (LLM + embeddings local) con contexto 32K–64K y almacenamiento ≥ 20 GB.',
  },
  {
    number: '15',
    title: 'Recomendaciones para Snapdragon 8 Elite (Ejecución Local)',
    summary: 'Aprovechamiento de Oryon CPU, Adreno GPU y Hexagon NPU.',
    content:
      '• Usar Qualcomm AI Engine Direct (QNN) o MLC-LLM con backend OpenCL/Vulkan FP16 para offloading de capas de atención a Hexagon NPU (hasta 3x menor consumo de batería frente a solo CPU).\n• Formato recomendado: GGUF Q4_K_M para máxima compatibilidad en llama.cpp (ARMv9.2 I8MM + dotprod habilitados en CMake) o INT4 AWQ en NPU.\n• Configuración térmica: prefills en NPU/GPU y decode limitado a 4–6 hilos Oryon con ThermalStatusListener de Android PowerManager para pausar lotes largos si temperatura > 41 °C.\n• KV Cache cuantizado en Q8_0 para duplicar la ventana de contexto sin disparar la RAM.',
  },
];

export const ANTI_DEPENDENCE_PLAN = [
  {
    provider: 'Google (Gemini)',
    impact: 'Medio',
    contingency: 'Conmutar router a DeepSeek V3 / Groq / Qwen local; TTS fallback a Piper ONNX offline.',
  },
  {
    provider: 'OpenAI',
    impact: 'Bajo',
    contingency: 'Solo capa premium opcional; reemplazable sin cambios de código vía contrato OpenAI-compatible.',
  },
  {
    provider: 'Anthropic (Claude)',
    impact: 'Bajo',
    contingency: 'Redirigir tareas de auditoría profunda a Gemini 4 Flash (Hydrogen) o Qwen 72B.',
  },
  {
    provider: 'Amazon / AWS',
    impact: 'Bajo',
    contingency: 'App local-first; sync E2EE usa S3-compatible (Cloudflare R2, Backblaze B2 o MinIO propio).',
  },
  {
    provider: 'Microsoft / GitHub',
    impact: 'Bajo',
    contingency: 'Espejo Git en servidor propio / GitLab y builds Gradle reproducibles offline.',
  },
  {
    provider: 'Modelos Open-Weights',
    impact: 'Crítico positivo',
    contingency: 'Pesos GGUF firmados por SHA-256 (Gemma, Qwen, Llama, Phi, Mistral) permanecen operativos incluso sin internet.',
  },
];

export const INITIAL_DEV_USERS: DevUser[] = [
  {
    id: 'usr-1',
    name: 'Arquitecto Principal',
    email: 'owner@jamkai.os',
    role: 'Owner',
    plan: 'Enterprise HK',
    active: true,
    lastActive: '2026-12-05',
  },
  {
    id: 'usr-2',
    name: 'Editorial Lead',
    email: 'studio@jamkai.os',
    role: 'Creator',
    plan: 'Creator Pro',
    active: true,
    lastActive: '2026-12-04',
  },
  {
    id: 'usr-3',
    name: 'Security Auditor',
    email: 'audit@jamkai.os',
    role: 'Auditor',
    plan: 'Free Local',
    active: true,
    lastActive: '2026-12-03',
  },
];

export const INITIAL_PLANS: DevSubscriptionPlan[] = [
  {
    id: 'plan-free',
    name: 'Free Local',
    audience: 'Individual local-first creators',
    monthlyUsd: 0,
    creditsIncluded: 100,
    localModels: true,
    encryptedSync: false,
    activeSubscribers: 1240,
  },
  {
    id: 'plan-pro',
    name: 'Creator Pro',
    audience: 'Multi-channel solo creators & agencies',
    monthlyUsd: 14,
    creditsIncluded: 2500,
    localModels: true,
    encryptedSync: true,
    activeSubscribers: 318,
  },
  {
    id: 'plan-hk',
    name: 'Enterprise HK',
    audience: 'Scaling teams & regional APAC hubs',
    monthlyUsd: 299,
    creditsIncluded: 60000,
    localModels: true,
    encryptedSync: true,
    activeSubscribers: 19,
  },
];

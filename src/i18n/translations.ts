import type { Locale } from '../types';

export interface TranslationDict {
  brand: string;
  nav: {
    home: string;
    openmanus: string;
    studios: string;
    brain: string;
    architecture: string;
  };
  actions: {
    run: string;
    running: string;
    save: string;
    saveToBrain: string;
    cancel: string;
    delete: string;
    exportMd: string;
    exportJson: string;
    exportWav: string;
    exportSvg: string;
    copy: string;
    copied: string;
    newMemory: string;
    verifyNow: string;
    darkMode: string;
    lightMode: string;
    menu: string;
    close: string;
    openStudio: string;
    reset: string;
  };
  modes: {
    fast: string;
    fastShort: string;
    fastDesc: string;
    powerful: string;
    powerfulShort: string;
    powerfulDesc: string;
    activeIndicator: string;
    autoDowngraded: string;
  };
  themes: {
    label: string;
    classic: string;
    pastel: string;
    midnight: string;
  };
  status: {
    verified: string;
    pending: string;
    unimplemented: string;
  };
  home: {
    headline: string;
    subtitle: string;
    promptPlaceholder: string;
    launchTask: string;
    quickStudiosTitle: string;
    recentBrainTitle: string;
    viewAllBrain: string;
    creditsBalance: string;
    creditsSaved: string;
    brainEntries: string;
    encryptionLabel: string;
    pillars: {
      local: string;
      memory: string;
      cost: string;
      security: string;
      verification: string;
    };
    cycleNote: string;
    templates: string[];
  };
  openmanus: {
    title: string;
    subtitle: string;
    taskLabel: string;
    agentsLabel: string;
    extensionsLabel: string;
    ecosystemMode: string;
    hongKongMode: string;
    educationMode: string;
    phasesTitle: string;
    consensusTitle: string;
    contradictionsTitle: string;
    improvementsTitle: string;
    scoringTitle: string;
    auditTitle: string;
    historyTitle: string;
    emptyState: string;
    phaseNames: {
      analysis: string;
      planning: string;
      execution: string;
      validation: string;
      memorization: string;
    };
    scoreLabels: {
      security: string;
      scalability: string;
      cost: string;
      automation: string;
      maintenance: string;
      independence: string;
      profitability: string;
      strategicValue: string;
      global: string;
    };
    auditLabels: {
      works: string;
      implemented: string;
      connected: string;
      tested: string;
      notSimulated: string;
      noRegressions: string;
    };
  };
  brain: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allLayers: string;
    layers: {
      user: string;
      project: string;
      app: string;
      global: string;
    };
    kinds: {
      objective: string;
      decision: string;
      error: string;
      solution: string;
      improvement: string;
      risk: string;
      metric: string;
      note: string;
    };
    formTitle: string;
    fieldTitle: string;
    fieldContent: string;
    fieldTags: string;
    fieldLayer: string;
    fieldKind: string;
    relatedTitle: string;
    encryptedNote: string;
    emptyTitle: string;
    emptyDesc: string;
  };
  studios: {
    title: string;
    subtitle: string;
    topicPlaceholder: string;
    audiencePlaceholder: string;
    generate: string;
    generating: string;
    savedLibrary: string;
    names: {
      content: string;
      news: string;
      social: string;
      youtube: string;
      voice: string;
      image: string;
      video: string;
      repurpose: string;
      trends: string;
      conflicts: string;
    };
    voice: {
      scriptLabel: string;
      voiceLabel: string;
      styleLabel: string;
      generateAudio: string;
      timelineTitle: string;
      note: string;
    };
    image: {
      composerTitle: string;
      headlineLabel: string;
      kickerLabel: string;
      aspectLabel: string;
      paletteLabel: string;
      aiPromptBtn: string;
      externalNote: string;
    };
  };
  architecture: {
    title: string;
    subtitle: string;
    tabs: {
      deliverables: string;
      matrix: string;
      router: string;
      tco: string;
      strategy: string;
    };
    router: {
      ramLabel: string;
      contextLabel: string;
      localFirst: string;
      recommended: string;
      fallbackChain: string;
    };
    tco: {
      users: string;
      tasksPerDay: string;
      localOffload: string;
      cloudSync: string;
      low: string;
      medium: string;
      high: string;
      initial: string;
      monthly: string;
      annual: string;
      perUser: string;
      hidden: string;
    };
  };
  devPanel: {
    title: string;
    subtitle: string;
    unlockedToast: string;
    tabs: {
      stats: string;
      logs: string;
      brain: string;
      ai: string;
      memory: string;
      security: string;
      backups: string;
      users: string;
      content: string;
      subscriptions: string;
    };
  };
  footer: {
    copyright: string;
    version: string;
  };
}

export const TRANSLATIONS: Record<Locale, TranslationDict> = {
  es: {
    brand: 'JAMKAI Creator OS',
    nav: {
      home: 'Inicio',
      openmanus: 'OpenManus',
      studios: 'Studios',
      brain: 'Brain',
      architecture: 'Arquitectura',
    },
    actions: {
      run: 'Ejecutar',
      running: 'Ejecutando...',
      save: 'Guardar',
      saveToBrain: 'Memorizar en Brain',
      cancel: 'Cancelar',
      delete: 'Eliminar',
      exportMd: 'Exportar MD',
      exportJson: 'Exportar JSON',
      exportWav: 'Descargar WAV',
      exportSvg: 'Descargar SVG',
      copy: 'Copiar',
      copied: 'Copiado',
      newMemory: 'Nueva memoria',
      verifyNow: 'Verificar AES-256',
      darkMode: 'Modo oscuro',
      lightMode: 'Modo claro',
      menu: 'Menú',
      close: 'Cerrar',
      openStudio: 'Abrir studio',
      reset: 'Restablecer',
    },
    modes: {
      fast: '⚡ Rápido',
      fastShort: 'Rápido',
      fastDesc: 'Máx. 200 palabras, mínimo contexto y latencia mínima en móvil.',
      powerful: '🧠 Potente',
      powerfulShort: 'Potente',
      powerfulDesc: 'Análisis profundo, contexto extendido, detección de contradicciones y mejoras.',
      activeIndicator: 'Modo activo',
      autoDowngraded: 'Tarea sencilla detectada: ejecutada en modo Rápido para ahorrar créditos.',
    },
    themes: {
      label: 'Tema',
      classic: 'Clásico',
      pastel: 'Pastel JAMKAI',
      midnight: 'Midnight',
    },
    status: {
      verified: '✅ Verificada',
      pending: '⚠ Pendiente de verificar',
      unimplemented: '❌ No implementada',
    },
    home: {
      headline: 'Tu sistema operativo de IA local-first',
      subtitle: 'Consulta tu Brain cifrado con AES-256, coordina 15 agentes especializados y produce contenido real sin simulaciones.',
      promptPlaceholder: 'Describe un objetivo, investigación, campaña o decisión técnica...',
      launchTask: 'Ejecutar en OpenManus',
      quickStudiosTitle: 'Estudios de creación',
      recentBrainTitle: 'Memoria Brain reciente',
      viewAllBrain: 'Abrir Brain completo',
      creditsBalance: 'Créditos disponibles',
      creditsSaved: 'Ahorrados por Brain',
      brainEntries: 'Memorias cifradas',
      encryptionLabel: 'Bóveda AES-256-GCM',
      pillars: {
        local: 'Local first',
        memory: 'Memory first',
        cost: 'Low cost first',
        security: 'Security first',
        verification: 'Verification first',
      },
      cycleNote: 'Flujo obligatorio: Consultar Brain → Actuar → Actualizar Brain',
      templates: [
        'Diseña un plan de lanzamiento en Hong Kong para JAMKAI con evaluación TCO y riesgos',
        'Convierte un vídeo de YouTube sobre IA local en Snapdragon Elite en campaña multicanal',
        'Analiza conflictos de marca para un nuevo módulo llamado JAMKAI Pulse',
      ],
    },
    openmanus: {
      title: 'Motor OpenManus Multiagente',
      subtitle: 'Planificación autónoma por subtareas, debate interno entre agentes, validación real y memorización automática.',
      taskLabel: 'Objetivo de la misión',
      agentsLabel: 'Agentes activos en la sesión',
      extensionsLabel: 'Extension Pack v2.1',
      ecosystemMode: 'Modo Ecosistema',
      hongKongMode: 'Modo Hong Kong',
      educationMode: 'Modo Educación',
      phasesTitle: 'Flujo de ejecución (5 fases)',
      consensusTitle: 'Consenso final',
      contradictionsTitle: 'Contradicciones y riesgos detectados',
      improvementsTitle: 'Mejoras propuestas',
      scoringTitle: 'Puntuación JAMKAI v2.1',
      auditTitle: 'Auditoría automática',
      historyTitle: 'Ejecuciones recientes',
      emptyState: 'Define un objetivo y selecciona los agentes para lanzar una ejecución real verificable.',
      phaseNames: {
        analysis: '01. Análisis',
        planning: '02. Planificación',
        execution: '03. Ejecución',
        validation: '04. Validación',
        memorization: '05. Memorización',
      },
      scoreLabels: {
        security: 'Seguridad',
        scalability: 'Escalabilidad',
        cost: 'Coste',
        automation: 'Automatización',
        maintenance: 'Mantenimiento',
        independence: 'Independencia tec.',
        profitability: 'Rentabilidad',
        strategicValue: 'Valor estratégico',
        global: 'Puntuación global',
      },
      auditLabels: {
        works: 'Funciona',
        implemented: 'Está implementado',
        connected: 'Está conectado',
        tested: 'Está probado',
        notSimulated: 'No es simulación',
        noRegressions: 'No rompe otra función',
      },
    },
    brain: {
      title: 'JAMKAI Brain Persistente',
      subtitle: 'Memoria viva cifrada localmente con AES-256-GCM. Toda ejecución consulta y actualiza este grafo.',
      searchPlaceholder: 'Búsqueda semántica por concepto, etiqueta o decisión...',
      allLayers: 'Todas las capas',
      layers: {
        user: 'Usuario',
        project: 'Proyectos',
        app: 'Aplicaciones',
        global: 'Global',
      },
      kinds: {
        objective: 'Objetivo',
        decision: 'Decisión técnica',
        error: 'Error encontrado',
        solution: 'Solución aplicada',
        improvement: 'Mejora propuesta',
        risk: 'Riesgo previo',
        metric: 'Métrica',
        note: 'Conocimiento',
      },
      formTitle: 'Registrar en Brain',
      fieldTitle: 'Título',
      fieldContent: 'Contenido y contexto',
      fieldTags: 'Etiquetas (separadas por coma)',
      fieldLayer: 'Capa de memoria',
      fieldKind: 'Tipo de registro',
      relatedTitle: 'Conocimientos relacionados',
      encryptedNote: 'Cifrado AES-256-GCM activo',
      emptyTitle: 'Sin coincidencias en Brain',
      emptyDesc: 'Ajusta tu búsqueda o registra una nueva memoria persistente.',
    },
    studios: {
      title: 'Creator Studios',
      subtitle: 'Herramientas especializadas conectadas a Brain e inferencia dual con exportación real.',
      topicPlaceholder: 'Tema, titular, producto o guion base...',
      audiencePlaceholder: 'Audiencia objetivo o contexto adicional (opcional)',
      generate: 'Generar contenido',
      generating: 'Generando con Gemini...',
      savedLibrary: 'Biblioteca guardada',
      names: {
        content: 'Content Studio',
        news: 'News Studio',
        social: 'Social Studio',
        youtube: 'YouTube Studio',
        voice: 'Voice Studio',
        image: 'Image Studio',
        video: 'Video Studio',
        repurpose: 'Repurpose',
        trends: 'Trend Engine',
        conflicts: 'Conflictos',
      },
      voice: {
        scriptLabel: 'Guion para voz en off (multilenguaje)',
        voiceLabel: 'Voz preentrenada',
        styleLabel: 'Estilo de narración',
        generateAudio: 'Sintetizar audio WAV real',
        timelineTitle: 'Timeline sincronizado',
        note: 'Audio generado mediante gemini-3.8-flash-lite-tts en formato WAV 24kHz exportable.',
      },
      image: {
        composerTitle: 'Compositor vectorial y prompts IA',
        headlineLabel: 'Titular visual',
        kickerLabel: 'Subtítulo / categoría',
        aspectLabel: 'Formato',
        paletteLabel: 'Paleta',
        aiPromptBtn: 'Generar prompts para motores externos',
        externalNote: 'Exportación SVG lista para uso inmediato. La generación raster directa (Flux, Midjourney, SDXL o Gemini Image de pago) requiere clave de facturación.',
      },
    },
    architecture: {
      title: 'Arquitectura y Entregables',
      subtitle: 'Especificación completa de JAMKAI Creator OS para Android, matriz anti-simulación, router multi-modelo y TCO real.',
      tabs: {
        deliverables: '15 Entregables',
        matrix: 'Anti-Simulación',
        router: 'Router Multi-Modelo',
        tco: 'Coste Real (TCO)',
        strategy: 'Ecosistema y HK',
      },
      router: {
        ramLabel: 'RAM disponible en Android',
        contextLabel: 'Contexto requerido (K tokens)',
        localFirst: 'Priorizar modelo local (GGUF / MLC / Ollama)',
        recommended: 'Modelo seleccionado automáticamente',
        fallbackChain: 'Cadena de respaldo (Local → Económica → Premium)',
      },
      tco: {
        users: 'Usuarios activos mensuales',
        tasksPerDay: 'Tareas IA / usuario / día',
        localOffload: 'Carga ejecutada en local (%)',
        cloudSync: 'Incluir sincronización cifrada en la nube',
        low: 'Escenario Bajo',
        medium: 'Escenario Medio',
        high: 'Escenario Alto',
        initial: 'Coste inicial',
        monthly: 'Coste mensual',
        annual: 'Coste anual',
        perUser: 'Por usuario / mes',
        hidden: 'Costes ocultos est.',
      },
    },
    devPanel: {
      title: 'Panel Desarrollador JAMKAI',
      subtitle: 'Consola oculta de administración y verificación en tiempo real.',
      unlockedToast: 'Panel Desarrollador JAMKAI desbloqueado.',
      tabs: {
        stats: 'Estadísticas',
        logs: 'Logs',
        brain: 'Brain',
        ai: 'IA',
        memory: 'Memoria',
        security: 'Seguridad',
        backups: 'Backups',
        users: 'Usuarios',
        content: 'Contenido',
        subscriptions: 'Suscripciones',
      },
    },
    footer: {
      copyright: '© 2026 JAMKAI Ecosystem',
      version: 'JAMKAI OS v2.1.0',
    },
  },
  en: {
    brand: 'JAMKAI Creator OS',
    nav: {
      home: 'Home',
      openmanus: 'OpenManus',
      studios: 'Studios',
      brain: 'Brain',
      architecture: 'Architecture',
    },
    actions: {
      run: 'Run',
      running: 'Running...',
      save: 'Save',
      saveToBrain: 'Save to Brain',
      cancel: 'Cancel',
      delete: 'Delete',
      exportMd: 'Export MD',
      exportJson: 'Export JSON',
      exportWav: 'Download WAV',
      exportSvg: 'Download SVG',
      copy: 'Copy',
      copied: 'Copied',
      newMemory: 'New memory',
      verifyNow: 'Verify AES-256',
      darkMode: 'Dark mode',
      lightMode: 'Light mode',
      menu: 'Menu',
      close: 'Close',
      openStudio: 'Open studio',
      reset: 'Reset',
    },
    modes: {
      fast: '⚡ Fast',
      fastShort: 'Fast',
      fastDesc: 'Max 200 words, minimal context, and ultra-low mobile latency.',
      powerful: '🧠 Powerful',
      powerfulShort: 'Powerful',
      powerfulDesc: 'Deep analysis, extended context, contradiction checks, and improvements.',
      activeIndicator: 'Active mode',
      autoDowngraded: 'Simple task detected: executed in Fast mode to conserve credits.',
    },
    themes: {
      label: 'Theme',
      classic: 'Classic',
      pastel: 'Pastel JAMKAI',
      midnight: 'Midnight',
    },
    status: {
      verified: '✅ Verified',
      pending: '⚠ Pending verification',
      unimplemented: '❌ Not implemented',
    },
    home: {
      headline: 'Your local-first AI operating system',
      subtitle: 'Query your AES-256 encrypted Brain, coordinate 15 specialized agents, and ship real content with zero simulation.',
      promptPlaceholder: 'Describe an objective, research brief, campaign, or technical decision...',
      launchTask: 'Run in OpenManus',
      quickStudiosTitle: 'Creator studios',
      recentBrainTitle: 'Recent Brain memory',
      viewAllBrain: 'Open full Brain',
      creditsBalance: 'Available credits',
      creditsSaved: 'Saved by Brain',
      brainEntries: 'Encrypted memories',
      encryptionLabel: 'AES-256-GCM Vault',
      pillars: {
        local: 'Local first',
        memory: 'Memory first',
        cost: 'Low cost first',
        security: 'Security first',
        verification: 'Verification first',
      },
      cycleNote: 'Mandatory loop: Query Brain → Act → Update Brain',
      templates: [
        'Design a Hong Kong launch plan for JAMKAI with TCO scenarios and risks',
        'Repurpose a YouTube video on local AI for Snapdragon Elite into a multi-channel campaign',
        'Analyze brand and domain conflicts for a new module named JAMKAI Pulse',
      ],
    },
    openmanus: {
      title: 'OpenManus Multi-Agent Engine',
      subtitle: 'Autonomous subtask planning, internal agent debate, real validation, and automatic memorization.',
      taskLabel: 'Mission objective',
      agentsLabel: 'Active agents in session',
      extensionsLabel: 'Extension Pack v2.1',
      ecosystemMode: 'Ecosystem Mode',
      hongKongMode: 'Hong Kong Mode',
      educationMode: 'Education Mode',
      phasesTitle: 'Execution pipeline (5 phases)',
      consensusTitle: 'Final consensus',
      contradictionsTitle: 'Detected contradictions & risks',
      improvementsTitle: 'Proposed improvements',
      scoringTitle: 'JAMKAI v2.1 Scorecard',
      auditTitle: 'Automatic audit',
      historyTitle: 'Recent runs',
      emptyState: 'Enter an objective and select agents to launch a verifiable real execution.',
      phaseNames: {
        analysis: '01. Analysis',
        planning: '02. Planning',
        execution: '03. Execution',
        validation: '04. Validation',
        memorization: '05. Memorization',
      },
      scoreLabels: {
        security: 'Security',
        scalability: 'Scalability',
        cost: 'Cost',
        automation: 'Automation',
        maintenance: 'Maintenance',
        independence: 'Tech independence',
        profitability: 'Profitability',
        strategicValue: 'Strategic value',
        global: 'Global score',
      },
      auditLabels: {
        works: 'Works',
        implemented: 'Implemented',
        connected: 'Connected',
        tested: 'Tested',
        notSimulated: 'Not simulated',
        noRegressions: 'No regressions',
      },
    },
    brain: {
      title: 'Persistent JAMKAI Brain',
      subtitle: 'Living knowledge vault encrypted locally with AES-256-GCM. Every action queries and updates this graph.',
      searchPlaceholder: 'Semantic search by concept, tag, or technical decision...',
      allLayers: 'All layers',
      layers: {
        user: 'User',
        project: 'Projects',
        app: 'Apps',
        global: 'Global',
      },
      kinds: {
        objective: 'Objective',
        decision: 'Technical decision',
        error: 'Error found',
        solution: 'Solution applied',
        improvement: 'Improvement',
        risk: 'Prior risk',
        metric: 'Metric',
        note: 'Knowledge',
      },
      formTitle: 'Record in Brain',
      fieldTitle: 'Title',
      fieldContent: 'Content & context',
      fieldTags: 'Tags (comma separated)',
      fieldLayer: 'Memory layer',
      fieldKind: 'Record type',
      relatedTitle: 'Related knowledge',
      encryptedNote: 'AES-256-GCM encryption active',
      emptyTitle: 'No matching Brain memories',
      emptyDesc: 'Adjust your search query or create a new persistent memory.',
    },
    studios: {
      title: 'Creator Studios',
      subtitle: 'Specialized production workflows wired to Brain memory, dual inference, and real file exports.',
      topicPlaceholder: 'Topic, headline, product, or source script...',
      audiencePlaceholder: 'Target audience or extra context (optional)',
      generate: 'Generate content',
      generating: 'Generating with Gemini...',
      savedLibrary: 'Saved library',
      names: {
        content: 'Content Studio',
        news: 'News Studio',
        social: 'Social Studio',
        youtube: 'YouTube Studio',
        voice: 'Voice Studio',
        image: 'Image Studio',
        video: 'Video Studio',
        repurpose: 'Repurpose',
        trends: 'Trend Engine',
        conflicts: 'Conflicts',
      },
      voice: {
        scriptLabel: 'Voiceover script (multilingual)',
        voiceLabel: 'Prebuilt voice',
        styleLabel: 'Delivery style',
        generateAudio: 'Synthesize real WAV audio',
        timelineTitle: 'Synced timeline',
        note: 'Generated with gemini-3.8-flash-lite-tts as an exportable 24kHz WAV file.',
      },
      image: {
        composerTitle: 'Vector composer & AI prompts',
        headlineLabel: 'Visual headline',
        kickerLabel: 'Kicker / category',
        aspectLabel: 'Aspect ratio',
        paletteLabel: 'Palette',
        aiPromptBtn: 'Generate prompts for external engines',
        externalNote: 'SVG export is ready immediately. Direct raster generation (Flux, Midjourney, SDXL, or paid Gemini Image) requires a billed key.',
      },
    },
    architecture: {
      title: 'Architecture & Deliverables',
      subtitle: 'Complete JAMKAI Creator OS Android blueprint, anti-simulation matrix, multi-model router, and real TCO.',
      tabs: {
        deliverables: '15 Deliverables',
        matrix: 'Anti-Simulation',
        router: 'Multi-Model Router',
        tco: 'Real TCO',
        strategy: 'Ecosystem & HK',
      },
      router: {
        ramLabel: 'Available Android RAM',
        contextLabel: 'Required context (K tokens)',
        localFirst: 'Prioritize local model (GGUF / MLC / Ollama)',
        recommended: 'Automatically selected model',
        fallbackChain: 'Fallback chain (Local → Economy → Premium)',
      },
      tco: {
        users: 'Monthly active users',
        tasksPerDay: 'AI tasks / user / day',
        localOffload: 'Local execution offload (%)',
        cloudSync: 'Include encrypted cloud sync',
        low: 'Low Scenario',
        medium: 'Medium Scenario',
        high: 'High Scenario',
        initial: 'Initial cost',
        monthly: 'Monthly cost',
        annual: 'Annual cost',
        perUser: 'Per user / month',
        hidden: 'Est. hidden costs',
      },
    },
    devPanel: {
      title: 'JAMKAI Developer Panel',
      subtitle: 'Hidden administration and live verification console.',
      unlockedToast: 'JAMKAI Developer Panel unlocked.',
      tabs: {
        stats: 'Statistics',
        logs: 'Logs',
        brain: 'Brain',
        ai: 'AI',
        memory: 'Memory',
        security: 'Security',
        backups: 'Backups',
        users: 'Users',
        content: 'Content',
        subscriptions: 'Subscriptions',
      },
    },
    footer: {
      copyright: '© 2026 JAMKAI Ecosystem',
      version: 'JAMKAI OS v2.1.0',
    },
  },
  zh: {
    brand: 'JAMKAI Creator OS',
    nav: {
      home: '首页',
      openmanus: 'OpenManus',
      studios: '创作工坊',
      brain: '知识大脑',
      architecture: '系统架构',
    },
    actions: {
      run: '执行',
      running: '执行中...',
      save: '保存',
      saveToBrain: '存入 Brain',
      cancel: '取消',
      delete: '删除',
      exportMd: '导出 MD',
      exportJson: '导出 JSON',
      exportWav: '下载 WAV',
      exportSvg: '下载 SVG',
      copy: '复制',
      copied: '已复制',
      newMemory: '新增记忆',
      verifyNow: '验证 AES-256',
      darkMode: '深色模式',
      lightMode: '浅色模式',
      menu: '菜单',
      close: '关闭',
      openStudio: '打开工坊',
      reset: '重置',
    },
    modes: {
      fast: '⚡ 极速',
      fastShort: '极速',
      fastDesc: '最多200词，最小上下文，移动端超低延迟。',
      powerful: '🧠 强力',
      powerfulShort: '强力',
      powerfulDesc: '深度分析、扩展上下文、矛盾检测与改进建议。',
      activeIndicator: '当前模式',
      autoDowngraded: '检测到简单任务：已自动切换为极速模式以节省额度。',
    },
    themes: {
      label: '主题',
      classic: '经典',
      pastel: '柔和 JAMKAI',
      midnight: '午夜',
    },
    status: {
      verified: '✅ 已验证',
      pending: '⚠ 待验证',
      unimplemented: '❌ 未实现',
    },
    home: {
      headline: '本地优先的 AI 创作操作系统',
      subtitle: '调用 AES-256 加密 Brain 持久记忆，协同 15 个专业智能体，真实产出内容，杜绝虚假模拟。',
      promptPlaceholder: '输入目标、研究主题、营销活动或技术决策...',
      launchTask: '在 OpenManus 中执行',
      quickStudiosTitle: '创作工坊',
      recentBrainTitle: '最近 Brain 记忆',
      viewAllBrain: '打开完整 Brain',
      creditsBalance: '可用额度',
      creditsSaved: 'Brain 节省额度',
      brainEntries: '加密记忆条目',
      encryptionLabel: 'AES-256-GCM 保险库',
      pillars: {
        local: '本地优先',
        memory: '记忆优先',
        cost: '低成本优先',
        security: '安全优先',
        verification: '验证优先',
      },
      cycleNote: '强制流程：查询 Brain → 执行任务 → 更新 Brain',
      templates: [
        '制定 JAMKAI 香港落地与国际化方案，包含 TCO 成本与风险评估',
        '将骁龙至尊版端侧 AI 的 YouTube 视频转化为全渠道内容矩阵',
        '分析新模块 JAMKAI Pulse 的商标与域名冲突风险',
      ],
    },
    openmanus: {
      title: 'OpenManus 多智能体引擎',
      subtitle: '自主子任务规划、智能体内部辩论、真实验证与自动记忆沉淀。',
      taskLabel: '任务目标',
      agentsLabel: '本次参与的智能体',
      extensionsLabel: '扩展包 v2.1',
      ecosystemMode: '生态模式',
      hongKongMode: '香港战略模式',
      educationMode: '高级教育模式',
      phasesTitle: '五阶段执行流程',
      consensusTitle: '最终共识',
      contradictionsTitle: '发现的矛盾与风险',
      improvementsTitle: '改进建议',
      scoringTitle: 'JAMKAI v2.1 八维评分',
      auditTitle: '自动审计清单',
      historyTitle: '最近执行记录',
      emptyState: '输入目标并选择智能体，以启动可验证的真实多智能体执行。',
      phaseNames: {
        analysis: '01. 分析',
        planning: '02. 规划',
        execution: '03. 执行',
        validation: '04. 验证',
        memorization: '05. 记忆',
      },
      scoreLabels: {
        security: '安全性',
        scalability: '可扩展性',
        cost: '成本控制',
        automation: '自动化',
        maintenance: '可维护性',
        independence: '技术独立性',
        profitability: '盈利能力',
        strategicValue: '战略价值',
        global: '综合评分',
      },
      auditLabels: {
        works: '正常运行',
        implemented: '已真实实现',
        connected: '已连接后端',
        tested: '已通过测试',
        notSimulated: '非模拟输出',
        noRegressions: '无功能破坏',
      },
    },
    brain: {
      title: 'JAMKAI 持久记忆 Brain',
      subtitle: '基于 AES-256-GCM 的本地加密知识库，每次操作自动查询与更新。',
      searchPlaceholder: '按概念、标签或技术决策进行语义搜索...',
      allLayers: '全部层级',
      layers: {
        user: '用户记忆',
        project: '项目记忆',
        app: '应用记忆',
        global: '全局记忆',
      },
      kinds: {
        objective: '目标',
        decision: '技术决策',
        error: '已知错误',
        solution: '解决方案',
        improvement: '改进建议',
        risk: '历史风险',
        metric: '关键指标',
        note: '知识条目',
      },
      formTitle: '写入 Brain 记忆',
      fieldTitle: '标题',
      fieldContent: '内容与上下文',
      fieldTags: '标签（用逗号分隔）',
      fieldLayer: '记忆层级',
      fieldKind: '记录类型',
      relatedTitle: '关联知识',
      encryptedNote: 'AES-256-GCM 加密已启用',
      emptyTitle: '未找到匹配的记忆',
      emptyDesc: '请调整关键词或创建新的持久化记忆条目。',
    },
    studios: {
      title: '全能创作工坊',
      subtitle: '连接 Brain 记忆与双模式推理的专业内容工作流，支持真实文件导出。',
      topicPlaceholder: '输入主题、标题、产品或原始脚本...',
      audiencePlaceholder: '目标受众或补充上下文（可选）',
      generate: '生成内容',
      generating: '正在调用 Gemini 生成...',
      savedLibrary: '已保存作品库',
      names: {
        content: '内容工坊',
        news: '新闻工坊',
        social: '社媒工坊',
        youtube: 'YouTube 工坊',
        voice: '语音工坊',
        image: '图像工坊',
        video: '视频工坊',
        repurpose: '一鱼多吃',
        trends: '趋势引擎',
        conflicts: '冲突检测',
      },
      voice: {
        scriptLabel: '多语言旁白脚本',
        voiceLabel: '预置人声',
        styleLabel: '播报风格',
        generateAudio: '合成真实 WAV 音频',
        timelineTitle: '同步时间轴',
        note: '通过 gemini-3.8-flash-lite-tts 真实合成 24kHz WAV 可导出音频。',
      },
      image: {
        composerTitle: '矢量封面合成与 AI 提示词',
        headlineLabel: '主标题',
        kickerLabel: '副标题 / 分类',
        aspectLabel: '画幅比例',
        paletteLabel: '配色方案',
        aiPromptBtn: '生成外部引擎提示词',
        externalNote: '支持即时导出 SVG。直接光栅图像生成（Flux、Midjourney、SDXL 或付费 Gemini Image）需配置计费密钥。',
      },
    },
    architecture: {
      title: '系统架构与 15 项交付物',
      subtitle: 'JAMKAI Creator OS 安卓端完整技术蓝图、反模拟验证矩阵、多模型路由与真实 TCO。',
      tabs: {
        deliverables: '15 项交付物',
        matrix: '反模拟矩阵',
        router: '多模型路由',
        tco: '真实 TCO',
        strategy: '生态与香港',
      },
      router: {
        ramLabel: '安卓可用内存 (RAM)',
        contextLabel: '所需上下文 (K tokens)',
        localFirst: '优先本地模型 (GGUF / MLC / Ollama)',
        recommended: '自动选择的模型',
        fallbackChain: '降级回退链（本地 → 经济 → 旗舰）',
      },
      tco: {
        users: '月活跃用户数',
        tasksPerDay: '人均每日 AI 任务',
        localOffload: '本地端侧卸载比例 (%)',
        cloudSync: '包含加密云同步',
        low: '低成本方案',
        medium: '中等方案',
        high: '高配方案',
        initial: '初始投入',
        monthly: '月度成本',
        annual: '年度总成本',
        perUser: '单用户 / 月',
        hidden: '预估隐性成本',
      },
    },
    devPanel: {
      title: 'JAMKAI 开发者面板',
      subtitle: '隐藏的系统管理与实时验证控制台。',
      unlockedToast: '已解锁 JAMKAI 开发者面板。',
      tabs: {
        stats: '统计',
        logs: '日志',
        brain: 'Brain',
        ai: 'AI 路由',
        memory: '内存',
        security: '安全',
        backups: '备份',
        users: '用户',
        content: '内容',
        subscriptions: '订阅',
      },
    },
    footer: {
      copyright: '© 2026 JAMKAI Ecosystem',
      version: 'JAMKAI OS v2.1.0',
    },
  },
};

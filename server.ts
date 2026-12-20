import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const app = express();
app.use(express.static(path.resolve(__dirname, 'public')));
app.use(express.json({ limit: '4mb' }));

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

let cachedTtsClient: GoogleGenAI | null = null;
function getTtsClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  if (!cachedTtsClient) {
    cachedTtsClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedTtsClient;
}

function languageName(locale: string): string {
  if (locale === 'en') return 'English';
  if (locale === 'zh') return 'Simplified Chinese (简体中文)';
  return 'Spanish (Español)';
}

function handleGeminiError(res: express.Response, err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
  if (message === 'GEMINI_API_KEY_MISSING') {
    return res.status(503).json({
      error:
        'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to execute real Gemini calls (no simulated outputs are returned).',
      code: 'API_KEY_MISSING',
    });
  }
  if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
    return res.status(429).json({
      error:
        'Gemini API quota exceeded (429 RESOURCE_EXHAUSTED). Please retry shortly or check your API key quota in Settings > Secrets.',
      code: 'QUOTA_EXCEEDED',
    });
  }
  if (message.includes('403') || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
    return res.status(403).json({
      error:
        'Gemini API key was rejected (403/400). Please check your attached key in Settings > Secrets.',
      code: 'API_KEY_INVALID',
    });
  }
  return res.status(500).json({
    error: `Gemini API call failed: ${message}`,
    code: 'UPSTREAM_ERROR',
  });
}

app.get('/api/health', (_req, res) => {
  const hasKey = Boolean(
    process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
  );
  res.json({
    ok: true,
    geminiConfigured: hasKey,
    models: {
      fast: 'gemini-3.1-flash-lite',
      powerful: 'gemini-4-hydrogen',
      tts: 'gemini-3.8-flash-lite-tts',
    },
    timestamp: new Date().toISOString(),
  });
});

app.post('/api/ai/openmanus', async (req, res) => {
  const start = Date.now();
  try {
    const {
      prompt,
      effectiveMode = 'fast',
      locale = 'es',
      agents = ['Planner Agent', 'Memory Agent', 'Audit Agent'],
      brainContext = [],
      extensions = {},
    } = req.body ?? {};

    if (!prompt || typeof prompt !== 'string' || prompt.trim().length < 2) {
      return res.status(400).json({ error: 'Prompt is required.' });
    }

    const ai = getAiClient();
    const isPowerful = effectiveMode === 'powerful';
    const model = isPowerful ? 'gemini-4-hydrogen' : 'gemini-3.1-flash-lite';
    const thinkingLevel = isPowerful ? ThinkingLevel.HIGH : ThinkingLevel.MINIMAL;

    const contextBlock =
      Array.isArray(brainContext) && brainContext.length > 0
        ? brainContext
            .slice(0, isPowerful ? 8 : 3)
            .map(
              (m: { layer?: string; kind?: string; title?: string; content?: string }) =>
                `[${m.layer}/${m.kind}] ${m.title}: ${m.content}`
            )
            .join('\n')
        : 'No matching prior memories in JAMKAI Brain.';

    const activeExt: string[] = [];
    if (extensions.ecosystemMode) activeExt.push('ECOSYSTEM MODE (evaluate JAMKAI module/memory/agent reuse)');
    if (extensions.hongKongMode) activeExt.push('HONG KONG MODE (evaluate HK/China/APAC grants, tax, expansion)');
    if (extensions.educationMode) activeExt.push('ADVANCED EDUCATION MODE (include learning path, exercises, concept map)');

    const systemInstruction = `You are the OpenManus Multi-Agent Orchestrator inside JAMKAI Creator OS.
Respond strictly in ${languageName(locale)}.
Never invent fake telemetry or pretend to have executed external OS commands. Be brutally honest (Anti-Simulation rule).
${
  isPowerful
    ? 'MODE: POWERFUL. Provide deep structured reasoning, justify conclusions, detect real contradictions/risks, and propose actionable improvements.'
    : 'MODE: FAST. Be concise, crisp, and mobile-friendly. Keep finalConsensus under 190 words and each phase brief (1-2 sentences).'
}
Active Extension Pack v2.1 flags: ${activeExt.length > 0 ? activeExt.join('; ') : 'Standard'}.
Participating agents: ${Array.isArray(agents) ? agents.join(', ') : 'Planner Agent'}.
Always follow the 5 mandatory phases: analysis, planning, execution, validation, memorization.`;

    const response = await ai.models.generateContent({
      model,
      contents: `JAMKAI BRAIN CONTEXT:\n${contextBlock}\n\nUSER OBJECTIVE:\n${prompt.trim()}`,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            phases: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phase: {
                    type: Type.STRING,
                    description: 'One of: analysis, planning, execution, validation, memorization',
                  },
                  agent: { type: Type.STRING },
                  output: { type: Type.STRING },
                },
                required: ['phase', 'agent', 'output'],
              },
            },
            finalConsensus: { type: Type.STRING },
            contradictions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            improvements: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            memorySummary: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                content: { type: Type.STRING },
                tags: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['title', 'content', 'tags'],
            },
            scores: {
              type: Type.OBJECT,
              properties: {
                security: { type: Type.NUMBER },
                scalability: { type: Type.NUMBER },
                cost: { type: Type.NUMBER },
                automation: { type: Type.NUMBER },
                maintenance: { type: Type.NUMBER },
                independence: { type: Type.NUMBER },
                profitability: { type: Type.NUMBER },
                strategicValue: { type: Type.NUMBER },
              },
              required: [
                'security',
                'scalability',
                'cost',
                'automation',
                'maintenance',
                'independence',
                'profitability',
                'strategicValue',
              ],
            },
          },
          required: [
            'phases',
            'finalConsensus',
            'contradictions',
            'improvements',
            'memorySummary',
            'scores',
          ],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return res.json({
      modelUsed: model,
      latencyMs: Date.now() - start,
      result: parsed,
    });
  } catch (err) {
    return handleGeminiError(res, err);
  }
});

const STUDIO_INSTRUCTIONS: Record<string, string> = {
  content:
    'Generate a complete professional piece inside Content Studio (support article, blog, SEO keywords, campaign angle, newsletter excerpt, ebook/course outline, and infographic bullet map). Use clean Markdown headings.',
  news:
    'Generate a complete News Studio package with exact sections: 1) SEO Title, 2) URL Slug, 3) Keywords (comma-separated), 4) Meta Description (<= 155 chars), 5) Executive Summary, 6) Categories, 7) Full Article.',
  social:
    'Generate a Social Studio pack covering TikTok, Instagram, Facebook, Threads, X, LinkedIn, and YouTube. Include Hooks, Copies, Hashtags, CTAs, a 3-part content series concept, and a 7-day editorial calendar.',
  youtube:
    'Generate a complete YouTube Studio blueprint: Idea, Research angles, SEO Title (3 options), SEO Description, Keywords, Tags, Chapters with timestamps, Timeline, Full Script, Storyboard (scene-by-scene), Thumbnail concept, and Thumbnail AI Prompt.',
  video:
    'Generate an end-to-end Video Studio pipeline: Topic -> Research -> Full Script -> Storyboard table -> Synchronized Timeline (timecode | visual scene | voiceover line | image prompt) -> Export checklist.',
  repurpose:
    'Act as the Repurpose System. Convert the source YouTube video/topic into: 1 Article, 1 Newsletter, 10 X posts (numbered 1-10), 5 LinkedIn posts, 5 Facebook posts, 5 Instagram posts, 3 YouTube Shorts scripts, and 3 Instagram Reels scripts.',
  trends:
    'Act as Trend Engine. Deliver: Emerging viral themes, rising keywords, profitable underserved niches, blue-ocean opportunities, monetization models, and verification warnings (note when live external market volume must be double-checked).',
  conflicts:
    'Act as Brand, Domain & Trademark Conflict Analyst. Evaluate potential collisions with existing companies, software products, domains (.com/.ai/.io/.app), app store names, and phonetic/visual similarities. Provide risk level (Low/Medium/High), safer naming alternatives, and a clear disclaimer to verify with official trademark registries (USPTO/EUIPO/HKIPD/WIPO).',
  image:
    'Act as Image Studio Art Director. Produce production-ready prompts tailored for Flux, Midjourney v6, SDXL, and Gemini Image, covering: illustrations, YouTube thumbnails, social posts, banners, and infographics. Include negative prompts, lighting, lens, and aspect ratio notes.',
};

app.post('/api/ai/studio', async (req, res) => {
  const start = Date.now();
  try {
    const {
      studio = 'content',
      topic,
      audience = '',
      format = '',
      effectiveMode = 'fast',
      locale = 'es',
      brainContext = [],
    } = req.body ?? {};

    if (!topic || typeof topic !== 'string' || topic.trim().length < 2) {
      return res.status(400).json({ error: 'Topic is required.' });
    }

    const ai = getAiClient();
    const isPowerful = effectiveMode === 'powerful';
    const model = isPowerful ? 'gemini-4-hydrogen' : 'gemini-3.1-flash-lite';
    const thinkingLevel = isPowerful ? ThinkingLevel.HIGH : ThinkingLevel.MINIMAL;

    const studioPrompt = STUDIO_INSTRUCTIONS[studio] ?? STUDIO_INSTRUCTIONS.content;
    const contextText =
      Array.isArray(brainContext) && brainContext.length > 0
        ? brainContext
            .slice(0, 4)
            .map((m: { title?: string; content?: string }) => `- ${m.title}: ${m.content}`)
            .join('\n')
        : 'None';

    const lengthRule =
      !isPowerful && studio !== 'repurpose'
        ? 'FAST MODE: Keep total output tight, punchy, and near 200 words while covering every required section briefly.'
        : 'POWERFUL MODE: Produce thorough, publication-ready output with concrete details and zero filler.';

    const response = await ai.models.generateContent({
      model,
      contents: `TOPIC / SOURCE:\n${topic.trim()}\n\nTARGET AUDIENCE / CONTEXT:\n${audience || 'General creator audience'}\n\nSUB-FORMAT:\n${format || 'Standard'}\n\nRELEVANT JAMKAI BRAIN CONTEXT:\n${contextText}`,
      config: {
        systemInstruction: `You are JAMKAI Creator OS (${studio.toUpperCase()} STUDIO). Write strictly in ${languageName(locale)}.\n${studioPrompt}\n${lengthRule}`,
        thinkingConfig: { thinkingLevel },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            body: { type: Type.STRING, description: 'Structured Markdown output' },
          },
          required: ['title', 'summary', 'body'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return res.json({
      modelUsed: model,
      latencyMs: Date.now() - start,
      title: parsed.title || topic.trim().slice(0, 60),
      summary: parsed.summary || '',
      body: parsed.body || '',
    });
  } catch (err) {
    return handleGeminiError(res, err);
  }
});

app.post('/api/ai/tts', async (req, res) => {
  const start = Date.now();
  try {
    const { text, voiceName = 'Kore', style = 'Clear, warm, natural narrator' } = req.body ?? {};
    if (!text || typeof text !== 'string' || text.trim().length < 2) {
      return res.status(400).json({ error: 'Script text is required for TTS.' });
    }
    const allowedVoices = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);
    const safeVoice = allowedVoices.has(voiceName) ? voiceName : 'Kore';

    const ttsAi = getTtsClient();
    const response = await ttsAi.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: text.trim().slice(0, 2500),
              speechMetadata: {
                style: String(style).slice(0, 140),
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: safeVoice },
          },
        },
      },
    });

    const base64Audio =
      response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      return res.status(502).json({
        error: 'TTS model returned no audio payload.',
        code: 'EMPTY_AUDIO',
      });
    }

    return res.json({
      modelUsed: 'gemini-3.8-flash-lite-tts',
      mimeType: 'audio/wav',
      voiceName: safeVoice,
      latencyMs: Date.now() - start,
      base64Audio,
    });
  } catch (err) {
    return handleGeminiError(res, err);
  }
});

async function startServer() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  httpServer.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use.`);
      process.exit(1);
    }
    throw err;
  });

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`JAMKAI Creator OS server listening on http://localhost:${PORT}`);
  });
}

startServer();

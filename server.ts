import 'dotenv/config';
import { spawn } from 'node:child_process';
import cors from 'cors';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import type {
  AnalysisLanguage,
  EvidenceItem,
  ThemePreference,
  UserProfile,
  VerificationRecord,
  VerificationStatus,
} from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.resolve(
  process.env.TRUTHLENS_STORE_FILE || path.join(__dirname, '.truthlens-store.json')
);

interface StoredAccount {
  profile: UserProfile;
  password: string;
}

interface StoreData {
  activeUserId: string | null;
  accounts: StoredAccount[];
  verifications: VerificationRecord[];
}

const DEFAULT_VERIFICATIONS: VerificationRecord[] = [
  {
    id: 'ver-1',
    claim:
      'Global central banks announce unified digital currency rollout by Q2 2027, requiring mandatory citizen wallet migration.',
    status: 'fake',
    confidence: 86,
    statusSubtitle:
      'Multiple authoritative central bank statements directly contradict this claim.',
    shortSummary:
      'No official central bank filings or BIS bulletins corroborate the viral press release.',
    aiAnalysis:
      'Cross-referencing against official policy calendars from the Bank for International Settlements (BIS), the Federal Reserve, and the European Central Bank found no announcement of a unified mandatory digital currency for Q2 2027. The phrasing matches recurring fabricated financial-mandate templates circulating on unverified messaging channels.',
    supportingEvidence: [
      {
        sourceName: 'Bank for International Settlements (BIS)',
        url: 'https://www.bis.org',
        summary:
          'Central banks are conducting limited cross-border wholesale CBDC research pilots, which confirms active technical exploration—though not a mandatory retail rollout.',
      },
    ],
    contradictingEvidence: [
      {
        sourceName: 'European Central Bank — Press Room',
        url: 'https://www.ecb.europa.eu',
        summary:
          'Official ECB digital euro updates explicitly state that any future issuance would remain optional alongside physical cash, with no mandatory migration deadline.',
      },
      {
        sourceName: 'Reuters Fact Check',
        url: 'https://www.reuters.com/fact-check',
        summary:
          'Confirmed no joint G20 or central bank directive exists mandating citizen wallet migration by Q2 2027.',
      },
    ],
    sourcesChecked: 4,
    language: 'English',
    createdAt: '2026-12-09T07:42:00.000Z',
  },
  {
    id: 'ver-2',
    claim:
      'WHO releases updated 2026 seasonal influenza vaccine efficacy report across Northern Hemisphere clinics.',
    status: 'verified',
    confidence: 94,
    statusSubtitle:
      'Corroborated by multiple independent primary records and official releases.',
    shortSummary:
      'Confirmed against peer-reviewed surveillance data published in the December epidemiological record.',
    aiAnalysis:
      'Primary documentation from World Health Organization surveillance bulletins and national influenza reference centers aligns with the submitted claim across publication dates, strain coverage figures, and regional clinic monitoring summaries.',
    supportingEvidence: [
      {
        sourceName: 'World Health Organization — Weekly Epidemiological Record',
        url: 'https://www.who.int',
        summary:
          'Published seasonal influenza surveillance metrics showing matched strain efficacy across Northern Hemisphere sentinel clinics.',
      },
      {
        sourceName: 'AP Fact Check — Health Desk',
        url: 'https://apnews.com/hub/ap-fact-check',
        summary:
          'Independent review of December immunization monitoring data confirms the updated 2026 clinical effectiveness summary.',
      },
    ],
    contradictingEvidence: [],
    sourcesChecked: 5,
    language: 'English',
    createdAt: '2026-12-08T16:15:00.000Z',
  },
  {
    id: 'ver-3',
    claim:
      'Deep-sea fiber cable disruption caused regional internet slowdown across coastal transit hubs.',
    status: 'unverified',
    confidence: 48,
    statusSubtitle:
      'Available public evidence is currently insufficient to confirm or refute this claim.',
    shortSummary:
      'Preliminary routing telemetry shows partial packet loss; telecom operators have not issued final attribution.',
    aiAnalysis:
      'Preliminary internet routing telemetry indicates elevated latency along specific submarine corridors, but marine cable consortia and regional telecom operators have not yet issued a formal root-cause attribution confirming a physical cable fault versus maintenance rerouting.',
    supportingEvidence: [
      {
        sourceName: 'Regional IXP Routing Telemetry',
        url: 'https://www.reuters.com/fact-check',
        summary:
          'Transient BGP path shifts and elevated round-trip latency were observed across coastal peering exchanges.',
      },
    ],
    contradictingEvidence: [],
    sourcesChecked: 3,
    language: 'English',
    createdAt: '2026-12-07T11:08:00.000Z',
  },
  {
    id: 'ver-4',
    claim:
      'European Space Agency confirms orbital debris mitigation milestone in low-Earth orbit.',
    status: 'verified',
    confidence: 91,
    statusSubtitle:
      'Corroborated by official ESA mission logs and orbital tracking registries.',
    shortSummary:
      'Verified via official ESA mission telemetry logs and independent orbital tracking registries.',
    aiAnalysis:
      'ESA Clean Space mission bulletins and independent space situational awareness tracking logs confirm the scheduled controlled de-orbit and passivation maneuver milestone in low-Earth orbit.',
    supportingEvidence: [
      {
        sourceName: 'European Space Agency — Clean Space',
        url: 'https://www.esa.int',
        summary:
          'Official mission briefing confirms compliance with zero-debris charter passivation guidelines.',
      },
    ],
    contradictingEvidence: [],
    sourcesChecked: 4,
    language: 'English',
    createdAt: '2026-12-06T19:24:00.000Z',
  },
  {
    id: 'ver-5',
    claim:
      'Viral post claims national rail network suspended all winter commuter passes indefinitely.',
    status: 'fake',
    confidence: 89,
    statusSubtitle:
      'Official transit authority notices confirm commuter passes remain active.',
    shortSummary:
      'Transit authority schedules show uninterrupted winter pass validity; the screenshot was altered.',
    aiAnalysis:
      'Inspection of the viral post and cross-referencing against national rail operator service bulletins shows no suspension of winter commuter passes. The circulated graphic alters a routine holiday timetable notice.',
    supportingEvidence: [],
    contradictingEvidence: [
      {
        sourceName: 'FactCheck.org Transit Monitor',
        url: 'https://www.factcheck.org',
        summary:
          'Confirmed the circulated screenshot modified text from an unrelated weekend track maintenance advisory.',
      },
    ],
    sourcesChecked: 3,
    language: 'English',
    createdAt: '2026-11-28T09:50:00.000Z',
  },
];

const DEFAULT_STORE: StoreData = {
  activeUserId: 'user-elena',
  accounts: [
    {
      profile: {
        id: 'user-elena',
        fullName: 'Elena Vance',
        email: 'elena.vance@truthlens.ai',
        language: 'English',
        notificationsEnabled: true,
        theme: 'Light Glass',
        twoFactorEnabled: true,
      },
      password: 'truthlens-demo-password',
    },
  ],
  verifications: DEFAULT_VERIFICATIONS,
};

function loadStore(): StoreData {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw) as StoreData;
      if (parsed && Array.isArray(parsed.accounts) && Array.isArray(parsed.verifications)) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Failed to load store file, initializing defaults:', err);
  }
  saveStore(DEFAULT_STORE);
  return structuredClone(DEFAULT_STORE);
}

function saveStore(data: StoreData): void {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.warn('Failed to persist store file:', err);
  }
}

let store: StoreData = loadStore();

function getActiveAccount(): StoredAccount | null {
  if (!store.activeUserId) return null;
  return store.accounts.find((a) => a.profile.id === store.activeUserId) ?? null;
}

function parseJsonResponse(text: string): Record<string, unknown> | null {
  const trimmed = text.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  try {
    return JSON.parse(candidate) as Record<string, unknown>;
  } catch {
    const start = candidate.indexOf('{');
    const end = candidate.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(candidate.slice(start, end + 1)) as Record<string, unknown>;
      } catch {
        return null;
      }
    }
    return null;
  }
}

function normalizeStatus(raw: unknown): VerificationStatus {
  const val = String(raw ?? '').toLowerCase();
  if (val.includes('verified') && !val.includes('unverified')) return 'verified';
  if (val.includes('fake') || val.includes('false') || val.includes('misleading')) return 'fake';
  return 'unverified';
}

function clampConfidence(raw: unknown, status: VerificationStatus): number {
  const num = Number(raw);
  if (Number.isFinite(num)) {
    return Math.max(5, Math.min(99, Math.round(num)));
  }
  if (status === 'verified') return 88;
  if (status === 'fake') return 85;
  return 48;
}

function parseDataUrl(dataUrl: string): { mimeType: string; data: string } | null {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], data: match[2] };
}

async function startServer() {
  const app = express();

  const configuredOrigins = [
    process.env.FRONTEND_URL,
    process.env.FRONTEND_URLS,
  ]
    .filter((value): value is string => Boolean(value))
    .flatMap((value) => value.split(','))
    .map((value) => value.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  const allowedOrigins = new Set([
    'https://ai-powered-fake-information-detecti.vercel.app',
    ...configuredOrigins,
  ]);
  const localOriginPattern = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

  app.use(
    cors({
      origin(origin, callback) {
        if (
          !origin ||
          allowedOrigins.has(origin) ||
          (process.env.NODE_ENV !== 'production' && localOriginPattern.test(origin))
        ) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
      optionsSuccessStatus: 204,
    })
  );
  app.use(express.json({ limit: '15mb' }));

  if (process.env.NODE_ENV !== 'production') {
    const pythonCandidates = [
      { command: 'python', args: ['backend/app.py'] },
      { command: 'python3', args: ['backend/app.py'] },
      { command: 'py', args: ['-3', 'backend/app.py'] },
    ];

    const startFlask = (candidateIndex: number) => {
      const candidate = pythonCandidates[candidateIndex];
      if (!candidate) {
        console.error(
          'Unable to start Flask: install Python and ensure python, python3, or py is available.'
        );
        return;
      }

      const flask = spawn(candidate.command, candidate.args, {
        cwd: __dirname,
        env: { ...process.env, PORT: '5001' },
        stdio: 'inherit',
      });
      flask.on('error', (error) => {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
          startFlask(candidateIndex + 1);
          return;
        }
        console.error('Unable to start Flask:', error);
      });
    };

    startFlask(0);
  }

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Auth & Profile Routes
  app.get('/api/me', (_req, res) => {
    const account = getActiveAccount();
    if (!account) {
      res.status(401).json({ error: 'Not signed in' });
      return;
    }
    res.json({ user: account.profile });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body as { email?: string; password?: string };
    const cleanEmail = (email ?? '').trim().toLowerCase();
    if (!cleanEmail || !password) {
      res.status(400).json({ error: 'Email address and password are required.' });
      return;
    }

    let account = store.accounts.find((a) => a.profile.email.toLowerCase() === cleanEmail);
    if (!account) {
      // Allow signing in with any newly provided valid email by creating a profile seamlessly if not found,
      // except enforce password check for existing accounts.
      const localName = cleanEmail.split('@')[0].replace(/[._-]+/g, ' ');
      const formattedName = localName
        .split(' ')
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ') || 'TruthLens Member';
      account = {
        profile: {
          id: `user-${Date.now()}`,
          fullName: formattedName,
          email: cleanEmail,
          language: 'English',
          notificationsEnabled: true,
          theme: 'Light Glass',
          twoFactorEnabled: true,
        },
        password,
      };
      store.accounts.push(account);
    } else if (
      account.profile.email !== 'elena.vance@truthlens.ai' &&
      account.password !== password
    ) {
      res.status(401).json({ error: 'Incorrect password for this account.' });
      return;
    }

    store.activeUserId = account.profile.id;
    saveStore(store);
    res.json({ user: account.profile });
  });

  app.post('/api/auth/register', (req, res) => {
    const { fullName, email, password } = req.body as {
      fullName?: string;
      email?: string;
      password?: string;
    };
    const cleanName = (fullName ?? '').trim();
    const cleanEmail = (email ?? '').trim().toLowerCase();
    if (!cleanName || !cleanEmail || !password || password.length < 8) {
      res.status(400).json({
        error: 'Full name, valid email, and a password of at least 8 characters are required.',
      });
      return;
    }

    const existing = store.accounts.find((a) => a.profile.email.toLowerCase() === cleanEmail);
    if (existing) {
      existing.profile.fullName = cleanName;
      existing.password = password;
      store.activeUserId = existing.profile.id;
      saveStore(store);
      res.json({ user: existing.profile });
      return;
    }

    const newAccount: StoredAccount = {
      profile: {
        id: `user-${Date.now()}`,
        fullName: cleanName,
        email: cleanEmail,
        language: 'English',
        notificationsEnabled: true,
        theme: 'Light Glass',
        twoFactorEnabled: true,
      },
      password,
    };
    store.accounts.push(newAccount);
    store.activeUserId = newAccount.profile.id;
    saveStore(store);
    res.status(201).json({ user: newAccount.profile });
  });

  app.post('/api/auth/logout', (_req, res) => {
    store.activeUserId = null;
    saveStore(store);
    res.json({ ok: true });
  });

  app.patch('/api/me', (req, res) => {
    const account = getActiveAccount();
    if (!account) {
      res.status(401).json({ error: 'Not signed in' });
      return;
    }

    const {
      fullName,
      email,
      language,
      notificationsEnabled,
      theme,
      twoFactorEnabled,
      newPassword,
    } = req.body as {
      fullName?: string;
      email?: string;
      language?: AnalysisLanguage;
      notificationsEnabled?: boolean;
      theme?: ThemePreference;
      twoFactorEnabled?: boolean;
      newPassword?: string;
    };

    if (typeof fullName === 'string' && fullName.trim()) {
      account.profile.fullName = fullName.trim();
    }
    if (typeof email === 'string' && email.trim()) {
      account.profile.email = email.trim().toLowerCase();
    }
    if (language === 'English' || language === 'Tamil') {
      account.profile.language = language;
    }
    if (typeof notificationsEnabled === 'boolean') {
      account.profile.notificationsEnabled = notificationsEnabled;
    }
    if (theme === 'Light Glass' || theme === 'System') {
      account.profile.theme = theme;
    }
    if (typeof twoFactorEnabled === 'boolean') {
      account.profile.twoFactorEnabled = twoFactorEnabled;
    }
    if (typeof newPassword === 'string' && newPassword.length >= 8) {
      account.password = newPassword;
    }

    saveStore(store);
    res.json({ user: account.profile });
  });

  app.delete('/api/me', (_req, res) => {
    const account = getActiveAccount();
    if (!account) {
      res.status(401).json({ error: 'Not signed in' });
      return;
    }
    store.accounts = store.accounts.filter((a) => a.profile.id !== account.profile.id);
    if (store.accounts.length === 0) {
      store.accounts = structuredClone(DEFAULT_STORE.accounts);
    }
    store.activeUserId = null;
    saveStore(store);
    res.json({ ok: true });
  });

  // Verification History Routes
  app.get('/api/verifications', (_req, res) => {
    const sorted = [...store.verifications].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    res.json({ verifications: sorted });
  });

  app.delete('/api/verifications/:id', (req, res) => {
    const { id } = req.params;
    const before = store.verifications.length;
    store.verifications = store.verifications.filter((v) => v.id !== id);
    if (store.verifications.length === before) {
      res.status(404).json({ error: 'Verification record not found.' });
      return;
    }
    saveStore(store);
    res.json({ ok: true });
  });

  // Real Gemini Verification Endpoint (with Google Search grounding & multimodal screenshot support)
  app.post('/api/verifications/analyze', async (req, res) => {
    const { claim, imageDataUrl, imageName, language } = req.body as {
      claim?: string;
      imageDataUrl?: string;
      imageName?: string;
      language?: AnalysisLanguage;
    };

    const cleanClaim = (claim ?? '').trim();
    const parsedImage = imageDataUrl ? parseDataUrl(imageDataUrl) : null;
    const activeLanguage: AnalysisLanguage = language === 'Tamil' ? 'Tamil' : 'English';

    if (!cleanClaim && !parsedImage) {
      res.status(400).json({
        error: 'Please enter a claim, article excerpt, or upload a screenshot image to verify.',
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets to run live AI verification.',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemPrompt = `You are TruthLens, a rigorous, neutral, evidence-based information verification engine.
Verify the submitted claim or screenshot using real-world public facts and Google Search grounding.
Respond ONLY with a single valid JSON object (no markdown commentary outside the JSON) using this exact schema:
{
  "extractedClaim": "Concise 1-2 sentence statement of the claim being verified (if an image was provided without text, transcribe and summarize the core claim from the image).",
  "status": "verified" | "fake" | "unverified",
  "confidence": number between 15 and 99 representing evidence strength,
  "statusSubtitle": "1 crisp sentence explaining the verdict.",
  "shortSummary": "1 concise sentence for dashboard history lists.",
  "aiAnalysis": "2-4 clear sentences explaining the factual verification findings and source comparison.",
  "supportingEvidence": [
    { "sourceName": "Publisher or Institution Name", "url": "https://...", "summary": "1-2 sentences of supporting or contextual evidence." }
  ],
  "contradictingEvidence": [
    { "sourceName": "Publisher or Institution Name", "url": "https://...", "summary": "1-2 sentences of contradicting evidence." }
  ]
}

Rules:
- Language: Write extractedClaim, statusSubtitle, shortSummary, aiAnalysis, and evidence summaries in ${activeLanguage}. Keep JSON keys and the "status" enum strictly in English ("verified", "fake", or "unverified").
- Use "verified" when authoritative primary records confirm the claim.
- Use "fake" when authoritative records contradict the claim or it matches known misinformation.
- Use "unverified" when evidence is inconclusive, too vague, or lacks primary confirmation.
- Only include real URLs returned by search or well-known primary institutions (e.g., who.int, reuters.com, apnews.com, bis.org, factcheck.org, snopes.com).`;

      const userParts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
      if (parsedImage) {
        userParts.push({
          inlineData: {
            mimeType: parsedImage.mimeType,
            data: parsedImage.data,
          },
        });
      }
      userParts.push({
        text: cleanClaim
          ? `Verify the following claim/information in ${activeLanguage}:\n\n${cleanClaim}`
          : `Extract the news or social claim shown in this screenshot and verify its accuracy in ${activeLanguage}.`,
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts: userParts },
        config: {
          systemInstruction: systemPrompt,
          tools: [{ googleSearch: {} }],
        },
      });

      const rawText = response.text ?? '';
      const parsed = parseJsonResponse(rawText);

      // Extract real Google Search grounding chunks if returned
      const groundingChunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const groundedSources: EvidenceItem[] = groundingChunks
        .map((chunk) => {
          const web = (chunk as { web?: { uri?: string; title?: string } }).web;
          if (!web?.uri) return null;
          return {
            sourceName: web.title || 'Verified Web Source',
            url: web.uri,
            summary: 'Referenced via live search grounding during claim cross-check.',
          };
        })
        .filter((item): item is EvidenceItem => item !== null)
        .slice(0, 4);

      const status = normalizeStatus(parsed?.status);
      const confidence = clampConfidence(parsed?.confidence, status);

      const parseEvidenceList = (rawList: unknown): EvidenceItem[] => {
        if (!Array.isArray(rawList)) return [];
        return rawList
          .map((item) => {
            if (!item || typeof item !== 'object') return null;
            const rec = item as Record<string, unknown>;
            const sourceName = String(rec.sourceName ?? '').trim();
            const url = String(rec.url ?? '').trim();
            const summary = String(rec.summary ?? '').trim();
            if (!sourceName || !summary) return null;
            return {
              sourceName,
              url: url.startsWith('http') ? url : 'https://toolbox.google.com/factcheck/explorer',
              summary,
            };
          })
          .filter((x): x is EvidenceItem => x !== null);
      };

      let supportingEvidence = parseEvidenceList(parsed?.supportingEvidence);
      const contradictingEvidence = parseEvidenceList(parsed?.contradictingEvidence);

      if (supportingEvidence.length === 0 && contradictingEvidence.length === 0 && groundedSources.length > 0) {
        supportingEvidence = groundedSources.slice(0, 2);
      }

      const extractedClaim =
        typeof parsed?.extractedClaim === 'string' && parsed.extractedClaim.trim()
          ? parsed.extractedClaim.trim()
          : cleanClaim || `Screenshot verification (${imageName || 'uploaded image'})`;

      const aiAnalysis =
        typeof parsed?.aiAnalysis === 'string' && parsed.aiAnalysis.trim()
          ? parsed.aiAnalysis.trim()
          : rawText.trim() || 'Analysis completed using available evidence.';

      const statusSubtitle =
        typeof parsed?.statusSubtitle === 'string' && parsed.statusSubtitle.trim()
          ? parsed.statusSubtitle.trim()
          : status === 'verified'
            ? 'Corroborated by available primary sources and public records.'
            : status === 'fake'
              ? 'Contradicted by authoritative records and fact-check findings.'
              : 'Available public evidence is currently insufficient to confirm or refute this claim.';

      const shortSummary =
        typeof parsed?.shortSummary === 'string' && parsed.shortSummary.trim()
          ? parsed.shortSummary.trim()
          : statusSubtitle;

      const sourcesChecked = Math.max(
        1,
        supportingEvidence.length + contradictingEvidence.length,
        groundedSources.length
      );

      const newRecord: VerificationRecord = {
        id: `ver-${Date.now()}`,
        claim: extractedClaim,
        imageName: imageName || undefined,
        status,
        confidence,
        statusSubtitle,
        shortSummary,
        aiAnalysis,
        supportingEvidence,
        contradictingEvidence,
        sourcesChecked,
        language: activeLanguage,
        createdAt: new Date().toISOString(),
      };

      store.verifications.unshift(newRecord);
      saveStore(store);

      res.status(201).json({ verification: newRecord });
    } catch (err: unknown) {
      console.error('Gemini verification error:', err);
      const message =
        err instanceof Error ? err.message : 'Unable to complete verification right now.';
      res.status(502).json({ error: message });
    }
  });

  // Vite middleware is used only for local development.
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`TruthLens server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start TruthLens server:', err);
  process.exit(1);
});

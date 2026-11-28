import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';

interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

interface StoredProgress {
  learnerName: string;
  unlockedAllStages: boolean;
  warmupAnswers: Record<string, string>;
  segmentsRead: string[];
  segmentVerifyAnswers: Record<string, number>;
  diagramHotspotsVisited: string[];
  labPredictions: Record<string, number>;
  lab1Milestones: string[];
  lab2Completed: boolean;
  lab3Completed: boolean;
  lab4Completed: boolean;
  quizAnswers: Record<string, string>;
  quizSubmitted: boolean;
  quizBestScore: number | null;
  assignment: {
    schemaCode: string;
    queryCode: string;
    resultOutput: string;
    tradeoffDefense: string;
    submitted: boolean;
    autoScore: number | null;
    feedback: string[];
  };
  peerReviews: Record<
    string,
    {
      scores: Record<string, number>;
      comment: string;
      submitted: boolean;
      accuracy: number;
    }
  >;
  selfAssessment: Record<string, number>;
  updatedAt?: string;
}

interface StoreData {
  users: Record<string, StoredUser>;
  progress: Record<string, StoredProgress>;
}

interface AuthenticatedRequest extends Request {
  authUser?: StoredUser;
}

const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET =
  (process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim()) ||
  crypto.randomBytes(32).toString('hex');

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'course-store.json');
if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid store path configuration');
}

let writeQueue: Promise<void> = Promise.resolve();

function createDefaultProgress(learnerName = 'Student Learner'): StoredProgress {
  return {
    learnerName,
    unlockedAllStages: false,
    warmupAnswers: {},
    segmentsRead: [],
    segmentVerifyAnswers: {},
    diagramHotspotsVisited: [],
    labPredictions: {},
    lab1Milestones: [],
    lab2Completed: false,
    lab3Completed: false,
    lab4Completed: false,
    quizAnswers: {},
    quizSubmitted: false,
    quizBestScore: null,
    assignment: {
      schemaCode: `CREATE TABLE film(id int PRIMARY KEY, doc jsonb);\nCREATE INDEX idx_film_cast ON film USING GIN (doc jsonb_path_ops);`,
      queryCode: `SELECT doc->>'title' AS title, doc#>>'{director,name}' AS director\nFROM film\nWHERE doc->'cast' @> '["Amy Adams"]';`,
      resultOutput: `Arrival | Denis Villeneuve\nHer | Spike Jonze\nAmerican Hustle | David O. Russell`,
      tradeoffDefense: '',
      submitted: false,
      autoScore: null,
      feedback: [],
    },
    peerReviews: {},
    selfAssessment: {},
    updatedAt: new Date().toISOString(),
  };
}

async function readStore(): Promise<StoreData> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      users: parsed.users && typeof parsed.users === 'object' ? parsed.users : {},
      progress: parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {},
    };
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === 'ENOENT') {
      return { users: {}, progress: {} };
    }
    throw err;
  }
}

function mutateStore<T>(mutator: (store: StoreData) => Promise<T> | T): Promise<T> {
  const next = writeQueue.then(async () => {
    const store = await readStore();
    const result = await mutator(store);
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmpPath = path.resolve(DATA_DIR, `course-store.${crypto.randomUUID()}.tmp`);
    if (!tmpPath.startsWith(DATA_DIR + path.sep)) {
      throw new Error('Invalid temp path');
    }
    await fs.writeFile(tmpPath, JSON.stringify(store, null, 2), 'utf8');
    await fs.rename(tmpPath, STORE_PATH);
    return result;
  });
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, 64, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    });
  });
  return `${salt}:${derived.toString('hex')}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, 64, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    });
  });
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signToken(userId: string): string {
  const payload = {
    sub: userId,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      sub?: unknown;
      exp?: unknown;
    };
    if (typeof payload.sub !== 'string' || typeof payload.exp !== 'number') return null;
    if (Date.now() > payload.exp) return null;
    return payload.sub;
  } catch {
    return null;
  }
}

function sanitizeStringRecord(input: unknown): Record<string, string> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(input)) {
    if (typeof k === 'string' && typeof v === 'string' && k.length <= 64 && v.length <= 64) {
      out[k] = v;
    }
  }
  return out;
}

function sanitizeNumberRecord(input: unknown): Record<string, number> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(input)) {
    if (typeof k === 'string' && typeof v === 'number' && Number.isFinite(v) && k.length <= 64) {
      out[k] = v;
    }
  }
  return out;
}

function sanitizeStringArray(input: unknown, maxLen = 40): string[] {
  if (!Array.isArray(input)) return [];
  return input
    .filter((item): item is string => typeof item === 'string' && item.length <= 240)
    .slice(0, maxLen);
}

function sanitizeProgress(raw: unknown, fallbackName: string): StoredProgress {
  const base = createDefaultProgress(fallbackName);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  const r = raw as Record<string, unknown>;

  const rawAssign =
    r.assignment && typeof r.assignment === 'object' && !Array.isArray(r.assignment)
      ? (r.assignment as Record<string, unknown>)
      : {};

  const rawPeer =
    r.peerReviews && typeof r.peerReviews === 'object' && !Array.isArray(r.peerReviews)
      ? (r.peerReviews as Record<string, unknown>)
      : {};

  const peerReviews: StoredProgress['peerReviews'] = {};
  for (const [subId, entry] of Object.entries(rawPeer)) {
    if (entry && typeof entry === 'object' && !Array.isArray(entry) && subId.length <= 64) {
      const e = entry as Record<string, unknown>;
      peerReviews[subId] = {
        scores: sanitizeNumberRecord(e.scores),
        comment: typeof e.comment === 'string' ? e.comment.slice(0, 1000) : '',
        submitted: Boolean(e.submitted),
        accuracy: typeof e.accuracy === 'number' && Number.isFinite(e.accuracy) ? e.accuracy : 0,
      };
    }
  }

  return {
    learnerName:
      typeof r.learnerName === 'string' && r.learnerName.trim()
        ? r.learnerName.trim().slice(0, 80)
        : fallbackName,
    unlockedAllStages: Boolean(r.unlockedAllStages),
    warmupAnswers: sanitizeStringRecord(r.warmupAnswers),
    segmentsRead: sanitizeStringArray(r.segmentsRead, 20),
    segmentVerifyAnswers: sanitizeNumberRecord(r.segmentVerifyAnswers),
    diagramHotspotsVisited: sanitizeStringArray(r.diagramHotspotsVisited, 20),
    labPredictions: sanitizeNumberRecord(r.labPredictions),
    lab1Milestones: sanitizeStringArray(r.lab1Milestones, 20),
    lab2Completed: Boolean(r.lab2Completed),
    lab3Completed: Boolean(r.lab3Completed),
    lab4Completed: Boolean(r.lab4Completed),
    quizAnswers: sanitizeStringRecord(r.quizAnswers),
    quizSubmitted: Boolean(r.quizSubmitted),
    quizBestScore:
      typeof r.quizBestScore === 'number' && Number.isFinite(r.quizBestScore)
        ? Math.max(0, Math.min(100, r.quizBestScore))
        : null,
    assignment: {
      schemaCode:
        typeof rawAssign.schemaCode === 'string'
          ? rawAssign.schemaCode.slice(0, 4000)
          : base.assignment.schemaCode,
      queryCode:
        typeof rawAssign.queryCode === 'string'
          ? rawAssign.queryCode.slice(0, 4000)
          : base.assignment.queryCode,
      resultOutput:
        typeof rawAssign.resultOutput === 'string'
          ? rawAssign.resultOutput.slice(0, 4000)
          : base.assignment.resultOutput,
      tradeoffDefense:
        typeof rawAssign.tradeoffDefense === 'string'
          ? rawAssign.tradeoffDefense.slice(0, 4000)
          : '',
      submitted: Boolean(rawAssign.submitted),
      autoScore:
        typeof rawAssign.autoScore === 'number' && Number.isFinite(rawAssign.autoScore)
          ? Math.max(0, Math.min(100, rawAssign.autoScore))
          : null,
      feedback: sanitizeStringArray(rawAssign.feedback, 12),
    },
    peerReviews,
    selfAssessment: sanitizeNumberRecord(r.selfAssessment),
    updatedAt: new Date().toISOString(),
  };
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const userId = verifyToken(token);
  if (!userId) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  const store = await readStore();
  const user = store.users[userId];
  if (!user) {
    res.status(401).json({ error: 'Account not found. Please sign in again.' });
    return;
  }
  req.authUser = user;
  next();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/auth/signup', async (req, res) => {
    try {
      const { name, email, password, initialProgress } = req.body ?? {};
      if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
        res.status(400).json({ error: 'Enter your full name (2–80 characters).' });
        return;
      }
      if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim().toLowerCase())) {
        res.status(400).json({ error: 'Enter a valid email address.' });
        return;
      }
      if (typeof password !== 'string' || password.length < 6 || password.length > 128) {
        res.status(400).json({ error: 'Password must be at least 6 characters.' });
        return;
      }

      const normalizedEmail = email.trim().toLowerCase();
      const trimmedName = name.trim();
      const passwordHash = await hashPassword(password);
      const userId = `usr_${crypto.randomUUID()}`;

      const created = await mutateStore((store) => {
        const duplicate = Object.values(store.users).some((u) => u.email === normalizedEmail);
        if (duplicate) {
          return null;
        }
        const user: StoredUser = {
          id: userId,
          name: trimmedName,
          email: normalizedEmail,
          passwordHash,
          createdAt: new Date().toISOString(),
        };
        const progress = sanitizeProgress(initialProgress, trimmedName);
        progress.learnerName = trimmedName;
        store.users[userId] = user;
        store.progress[userId] = progress;
        return { user, progress };
      });

      if (!created) {
        res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
        return;
      }

      const token = signToken(created.user.id);
      res.status(201).json({
        token,
        user: {
          id: created.user.id,
          name: created.user.name,
          email: created.user.email,
        },
        progress: created.progress,
      });
    } catch {
      res.status(500).json({ error: 'Could not create account. Please try again.' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body ?? {};
      if (typeof email !== 'string' || typeof password !== 'string') {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
      }
      const normalizedEmail = email.trim().toLowerCase();
      const store = await readStore();
      const user = Object.values(store.users).find((u) => u.email === normalizedEmail);
      if (!user) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const valid = await verifyPassword(password, user.passwordHash);
      if (!valid) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const progress = store.progress[user.id] || createDefaultProgress(user.name);
      const token = signToken(user.id);
      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
        progress,
      });
    } catch {
      res.status(500).json({ error: 'Sign-in failed. Please try again.' });
    }
  });

  app.get('/api/auth/me', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const store = await readStore();
    const progress = store.progress[user.id] || createDefaultProgress(user.name);
    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      progress,
    });
  });

  app.get('/api/progress', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const store = await readStore();
    const progress = store.progress[user.id] || createDefaultProgress(user.name);
    res.json({ progress });
  });

  app.put('/api/progress', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.authUser!;
      const sanitized = sanitizeProgress(req.body?.progress, user.name);
      await mutateStore((store) => {
        store.progress[user.id] = sanitized;
      });
      res.json({ ok: true, updatedAt: sanitized.updatedAt });
    } catch {
      res.status(500).json({ error: 'Could not save progress.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();

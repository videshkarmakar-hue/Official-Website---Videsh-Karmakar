import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import multer from 'multer';
import {PORTFOLIO_DATA, type DevelopedAppSlot} from './src/data/portfolioData.ts';

interface ContactRecord {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  submittedAt: string;
}

interface PortfolioState {
  ownerPasscodeHash: string | null;
  ownerPasscodeSalt: string | null;
  apps: DevelopedAppSlot[];
}

interface SessionRecord {
  expiresAt: number;
}

// Works both from source (tsx) and from the bundled entry in dist-server/.
const PROJECT_ROOT = process.env.APP_ROOT
  ? path.resolve(process.env.APP_ROOT)
  : process.cwd();

const PORT = Number(process.env.PORT) || 3000;
// Hosting providers need every interface; local development stays on loopback.
const HOST =
  process.env.HOST ||
  (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1');
// DATA_DIR must point at the persistent disk when deployed.
const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(PROJECT_ROOT, 'data');
const DIST_DIR = path.resolve(PROJECT_ROOT, 'dist');
// Public origin used in the Open Graph tags of app share pages.
const SITE_URL = (process.env.SITE_URL || 'https://videshkarmakarlive.vercel.app').replace(
  /\/$/,
  '',
);
const STATE_FILE = path.join(DATA_DIR, 'portfolio-state.json');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const APK_UPLOADS_DIR = path.join(UPLOADS_DIR, 'apks');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_APK_SIZE_BYTES = 200 * 1024 * 1024;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 8;

const contactSubmissions: ContactRecord[] = [];
const sessions = new Map<string, SessionRecord>();
const loginFailures = new Map<string, {count: number; resetAt: number}>();

const loginKey = (req: express.Request) => req.ip || req.socket.remoteAddress || 'unknown';

const loginBlockedFor = (req: express.Request) => {
  const entry = loginFailures.get(loginKey(req));
  if (!entry) return 0;
  if (Date.now() > entry.resetAt) {
    loginFailures.delete(loginKey(req));
    return 0;
  }
  return entry.count >= LOGIN_MAX_ATTEMPTS
    ? Math.ceil((entry.resetAt - Date.now()) / 1000)
    : 0;
};

const recordLoginFailure = (req: express.Request) => {
  const key = loginKey(req);
  const entry = loginFailures.get(key);
  if (!entry || Date.now() > entry.resetAt) {
    loginFailures.set(key, {count: 1, resetAt: Date.now() + LOGIN_WINDOW_MS});
    return;
  }
  entry.count += 1;
};

const ensureDir = (dir: string) => {
  fs.mkdirSync(dir, {recursive: true});
};

const defaultState = (): PortfolioState => ({
  ownerPasscodeHash: null,
  ownerPasscodeSalt: null,
  apps: structuredClone(PORTFOLIO_DATA.developedApps),
});

const normalizeApps = (value: unknown): DevelopedAppSlot[] => {
  if (!Array.isArray(value)) return structuredClone(PORTFOLIO_DATA.developedApps);
  const apps: DevelopedAppSlot[] = [];
  for (const item of value) {
    if (!item || typeof item !== 'object') continue;
    const raw = item as Record<string, unknown>;
    const id =
      typeof raw.id === 'string' && raw.id.trim()
        ? raw.id.trim()
        : `app-slot-${String(apps.length + 1).padStart(2, '0')}`;
    const slotNumber =
      typeof raw.slotNumber === 'string' && raw.slotNumber.trim()
        ? raw.slotNumber.trim()
        : String(apps.length + 1).padStart(2, '0');
    const appName =
      typeof raw.appName === 'string' && raw.appName.trim()
        ? raw.appName.trim()
        : `App ${slotNumber}`;
    const category =
      typeof raw.category === 'string' && raw.category.trim()
        ? raw.category.trim()
        : 'Android · Application';
    const description =
      typeof raw.description === 'string' ? raw.description.trim() : '';
    apps.push({
      ...(raw as unknown as DevelopedAppSlot),
      id,
      slotNumber,
      appName,
      websiteUrl: typeof raw.websiteUrl === 'string' ? raw.websiteUrl.trim() : '',
      downloadUrl:
        typeof raw.downloadUrl === 'string' ? raw.downloadUrl.trim() : '',
      description,
      category,
      isPopulated: raw.isPopulated !== false,
    });
  }
  return apps.length > 0 ? apps : structuredClone(PORTFOLIO_DATA.developedApps);
};

const loadState = (): PortfolioState => {
  ensureDir(DATA_DIR);
  ensureDir(APK_UPLOADS_DIR);
  if (!fs.existsSync(STATE_FILE)) {
    const initial = defaultState();
    fs.writeFileSync(STATE_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = JSON.parse(
      fs.readFileSync(STATE_FILE, 'utf8')
    ) as Partial<PortfolioState>;
    return {
      ownerPasscodeHash:
        typeof raw.ownerPasscodeHash === 'string' ? raw.ownerPasscodeHash : null,
      ownerPasscodeSalt:
        typeof raw.ownerPasscodeSalt === 'string' ? raw.ownerPasscodeSalt : null,
      apps: normalizeApps(raw.apps),
    };
  } catch {
    const fallback = defaultState();
    fs.writeFileSync(STATE_FILE, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
};

let state = loadState();

/** Matches slugifyAppName in src/components/DevelopedAppsSection.tsx and scripts/generate-app-pages.mjs. */
const slugifyAppName = (name: string, fallbackId: string) => {
  const base = String(name ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || fallbackId;
};

const escapeHtml = (value: string) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const setMetaTag = (html: string, attr: 'name' | 'property', key: string, value: string) => {
  const pattern = new RegExp(
    `<meta\\s+${attr}=["']${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']\\s+content=["'][\\s\\S]*?["']\\s*/?>`,
    'g',
  );
  return html.replace(pattern, `<meta ${attr}="${key}" content="${escapeHtml(value)}" />`);
};

let shareTemplate: string | null = null;

const readShareTemplate = () => {
  if (shareTemplate) return shareTemplate;
  const file = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(file)) return null;
  shareTemplate = fs.readFileSync(file, 'utf8');
  return shareTemplate;
};

/**
 * The SPA shell with this app's own Open Graph/Twitter tags, used for
 * /apps/<slug> so a shared app link previews that app instead of the site card.
 * Mirrors the tags that scripts/generate-app-pages.mjs bakes in at build time,
 * but reads the live catalog, so apps added through the owner tools get one too.
 */
const appSharePage = (app: DevelopedAppSlot) => {
  const template = readShareTemplate();
  if (!template) return null;

  const slug = slugifyAppName(app.appName, app.id);
  const platform = String(app.category ?? '').split('\u00b7')[0].trim();
  const title = platform
    ? `${app.appName} \u2014 ${platform} App by Videsh Karmakar`
    : `${app.appName} \u2014 Videsh Karmakar`;
  const description = [app.tagline, String(app.description ?? '').replace(/\s+/g, ' ').trim()]
    .map((part) => (part ? String(part).trim() : ''))
    .filter(Boolean)
    .join(' \u2014 ');
  const trimmed =
    description.length > 200 ? `${description.slice(0, 197).trimEnd()}\u2026` : description;
  const body = trimmed || `${app.appName} by Videsh Karmakar.`;
  const url = `${SITE_URL}/apps/${slug}`;
  const ownImage = path.join(DIST_DIR, 'og', 'apps', `${slug}.jpg`);
  const image = `${SITE_URL}${fs.existsSync(ownImage) ? `/og/apps/${slug}.jpg` : '/og-image.jpg?v=3'}`;

  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<link rel="canonical" href="[^"]*" \/>/,
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
  );
  html = setMetaTag(html, 'name', 'description', body);
  html = setMetaTag(html, 'property', 'og:title', title);
  html = setMetaTag(html, 'property', 'og:description', body);
  html = setMetaTag(html, 'property', 'og:url', url);
  html = setMetaTag(html, 'property', 'og:image', image);
  html = setMetaTag(html, 'property', 'og:image:secure_url', image);
  html = setMetaTag(html, 'property', 'og:image:type', 'image/jpeg');
  html = setMetaTag(html, 'property', 'og:image:alt', title);
  html = setMetaTag(html, 'name', 'twitter:title', title);
  html = setMetaTag(html, 'name', 'twitter:description', body);
  html = setMetaTag(html, 'name', 'twitter:image', image);
  html = setMetaTag(html, 'name', 'twitter:image:alt', title);
  return html;
};

const saveState = () => {
  ensureDir(DATA_DIR);
  const tmp = `${STATE_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tmp, STATE_FILE);
};

const hashPasscode = (passcode: string, salt: string) =>
  crypto.scryptSync(passcode, salt, 64).toString('hex');

const createSession = () => {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, {expiresAt: Date.now() + SESSION_TTL_MS});
  return token;
};

const getToken = (req: express.Request) => {
  const header = req.header('authorization') || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() || '';
};

const isAuthenticated = (req: express.Request) => {
  const token = getToken(req);
  if (!token) return false;
  const record = sessions.get(token);
  if (!record) return false;
  if (record.expiresAt < Date.now()) {
    sessions.delete(token);
    return false;
  }
  return true;
};

const requireAuth: express.RequestHandler = (req, res, next) => {
  if (!isAuthenticated(req)) {
    res.status(401).json({error: 'Owner authentication required.'});
    return;
  }
  next();
};

const sanitizeFilename = (name: string) =>
  name
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120) || 'app.apk';

const apkStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    ensureDir(APK_UPLOADS_DIR);
    cb(null, APK_UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext =
      path.extname(file.originalname).toLowerCase() === '.apk' ? '.apk' : '.apk';
    const base = sanitizeFilename(
      path.basename(file.originalname, path.extname(file.originalname))
    );
    cb(null, `${Date.now()}-${base}${ext}`);
  },
});

const apkUpload = multer({
  storage: apkStorage,
  limits: {fileSize: MAX_APK_SIZE_BYTES},
  fileFilter: (_req, file, cb) => {
    const isApkName = file.originalname.toLowerCase().endsWith('.apk');
    const isOctet =
      file.mimetype === 'application/vnd.android.package-archive' ||
      file.mimetype === 'application/octet-stream';
    if (!isApkName || !isOctet) {
      cb(new Error('Only .apk files are allowed.'));
      return;
    }
    cb(null, true);
  },
});

const cleanString = (value: unknown, fallback = '') =>
  typeof value === 'string' ? value.trim() : fallback;

const cleanStringArray = (value: unknown) =>
  Array.isArray(value)
    ? value
        .filter((v): v is string => typeof v === 'string')
        .map((v) => v.trim())
        .filter(Boolean)
    : undefined;

const cleanAppInfo = (value: unknown) => {
  if (!Array.isArray(value)) return undefined;
  const rows = value
    .filter((v) => v && typeof v === 'object')
    .map((v) => {
      const row = v as Record<string, unknown>;
      return {label: cleanString(row.label), value: cleanString(row.value)};
    })
    .filter((r) => r.label && r.value);
  return rows.length > 0 ? rows : undefined;
};

const cleanHighlights = (value: unknown) => {
  if (!Array.isArray(value)) return undefined;
  const rows = value
    .filter((v) => v && typeof v === 'object')
    .map((v) => {
      const row = v as Record<string, unknown>;
      return {title: cleanString(row.title), detail: cleanString(row.detail)};
    })
    .filter((r) => r.title && r.detail);
  return rows.length > 0 ? rows : undefined;
};

const normalizeAppInput = (
  input: Record<string, unknown>,
  existing?: DevelopedAppSlot
): DevelopedAppSlot => {
  const id = cleanString(input.id) || existing?.id || `app-slot-${Date.now()}`;
  const slotNumber =
    cleanString(input.slotNumber) ||
    existing?.slotNumber ||
    String(state.apps.length + 1).padStart(2, '0');
  const appName = cleanString(input.appName) || existing?.appName || 'Untitled App';
  const category =
    cleanString(input.category) || existing?.category || 'Android · Application';
  const description = cleanString(input.description) || existing?.description || '';
  const websiteUrl = cleanString(input.websiteUrl);
  const downloadUrl =
    cleanString(input.downloadUrl) || existing?.downloadUrl || '';
  const isPopulated = input.isPopulated === false ? false : true;
  const tagline = cleanString(input.tagline) || undefined;
  const designNote = cleanString(input.designNote) || undefined;
  const updatesNote = cleanString(input.updatesNote) || undefined;
  const projectStatus = cleanString(input.projectStatus) || undefined;
  const disclaimer = cleanString(input.disclaimer) || undefined;
  const privacyNote = cleanString(input.privacyNote) || undefined;
  const about = cleanStringArray(input.about);
  const installationSteps = cleanStringArray(input.installationSteps);
  const privacyExcluded = cleanStringArray(input.privacyExcluded);
  const appInfo = cleanAppInfo(input.appInfo);
  const highlights = cleanHighlights(input.highlights);

  // Brand-new entries are flagged so the site can highlight them as "New Added".
  const isNew = existing ? existing.isNew === true : true;

  return {
    ...existing,
    id,
    slotNumber,
    appName,
    websiteUrl,
    downloadUrl,
    description,
    category,
    isPopulated,
    isNew,
    tagline,
    about,
    highlights,
    appInfo,
    designNote,
    installationSteps,
    updatesNote,
    projectStatus,
    disclaimer,
    privacyNote,
    privacyExcluded,
  };
};

const getPortfolio = () => ({
  ...PORTFOLIO_DATA,
  developedApps: state.apps,
});

async function startServer(): Promise<void> {
  const app = express();
  // Behind a hosting proxy, so rate limiting sees the real client IP.
  app.set('trust proxy', 1);
  app.use(express.json({limit: '1mb'}));
  app.use('/uploads', express.static(UPLOADS_DIR));

  app.get('/api/health', (_req, res) => {
    res.json({status: 'ok', timestamp: new Date().toISOString()});
  });

  app.get('/api/portfolio', (_req, res) => {
    res.json(getPortfolio());
  });

  app.get('/api/releases', (req, res) => {
    const genre =
      typeof req.query.genre === 'string' ? req.query.genre.trim() : 'All';
    if (genre === 'All' || genre === '') {
      res.json({releases: PORTFOLIO_DATA.releases});
      return;
    }
    const filtered = PORTFOLIO_DATA.releases.filter(
      (item) => item.genre.toLowerCase() === genre.toLowerCase()
    );
    res.json({releases: filtered});
  });

  app.get('/api/youtube', (_req, res) => {
    res.json(PORTFOLIO_DATA.youtubeChannel);
  });

  app.get('/api/apps', (_req, res) => {
    res.json({apps: state.apps});
  });

  app.get('/api/manage/status', (req, res) => {
    res.json({
      hasOwner: Boolean(state.ownerPasscodeHash && state.ownerPasscodeSalt),
      authenticated: isAuthenticated(req),
      storage: 'server',
      apiAvailable: true,
    });
  });

  app.post('/api/manage/setup', (req, res) => {
    if (state.ownerPasscodeHash) {
      res.status(409).json({error: 'Owner passcode is already set. Sign in instead.'});
      return;
    }
    const passcode = cleanString(req.body?.passcode);
    if (passcode.length < 6) {
      res.status(400).json({error: 'Passcode must be at least 6 characters.'});
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    state.ownerPasscodeHash = hashPasscode(passcode, salt);
    state.ownerPasscodeSalt = salt;
    saveState();
    res.json({token: createSession()});
  });

  app.post('/api/manage/login', (req, res) => {
    if (!state.ownerPasscodeHash || !state.ownerPasscodeSalt) {
      res
        .status(409)
        .json({error: 'Owner passcode is not set yet. Complete setup first.'});
      return;
    }
    const passcode = cleanString(req.body?.passcode);
    const blockedFor = loginBlockedFor(req);
    if (blockedFor > 0) {
      res.status(429).json({
        error: `Too many attempts. Try again in ${Math.ceil(blockedFor / 60)} minute(s).`,
      });
      return;
    }
    const hash = hashPasscode(passcode, state.ownerPasscodeSalt);
    const expected = Buffer.from(state.ownerPasscodeHash, 'hex');
    const actual = Buffer.from(hash, 'hex');
    const ok =
      expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
    if (!ok) {
      recordLoginFailure(req);
      res.status(401).json({error: 'Incorrect passcode.'});
      return;
    }
    loginFailures.delete(loginKey(req));
    res.json({token: createSession()});
  });

  app.post('/api/manage/logout', requireAuth, (req, res) => {
    const token = getToken(req);
    if (token) sessions.delete(token);
    res.json({ok: true});
  });

  app.get('/api/manage/apps', requireAuth, (_req, res) => {
    res.json({apps: state.apps});
  });

  app.post('/api/manage/apps', requireAuth, (req, res) => {
    const input = (req.body || {}) as Record<string, unknown>;
    const id = cleanString(input.id) || `app-slot-${Date.now()}`;
    if (state.apps.some((a) => a.id === id)) {
      res.status(409).json({error: 'An app with this id already exists.'});
      return;
    }
    const appEntry = normalizeAppInput({...input, id});
    state.apps.push(appEntry);
    saveState();
    res.status(201).json({app: appEntry, apps: state.apps});
  });

  app.put('/api/manage/apps/:id', requireAuth, (req, res) => {
    const id = req.params.id;
    const index = state.apps.findIndex((a) => a.id === id);
    if (index === -1) {
      res.status(404).json({error: 'App not found.'});
      return;
    }
    const input = (req.body || {}) as Record<string, unknown>;
    const updated = normalizeAppInput({...input, id}, state.apps[index]);
    state.apps[index] = updated;
    saveState();
    res.json({app: updated, apps: state.apps});
  });

  app.post('/api/manage/apps/:id/apk', requireAuth, (req, res) => {
    apkUpload.single('apk')(req, res, (err) => {
      if (err) {
        res.status(400).json({error: err.message || 'APK upload failed.'});
        return;
      }
      const id = req.params.id;
      const index = state.apps.findIndex((a) => a.id === id);
      if (index === -1) {
        if (req.file) fs.unlink(req.file.path, () => undefined);
        res.status(404).json({error: 'App not found.'});
        return;
      }
      if (!req.file) {
        res.status(400).json({error: 'No APK file provided.'});
        return;
      }
      const downloadUrl = `/uploads/apks/${req.file.filename}`;
      const updated = {...state.apps[index], downloadUrl};
      state.apps[index] = updated;
      saveState();
      res.json({app: updated, apps: state.apps, downloadUrl});
    });
  });

  app.delete('/api/manage/apps/:id', requireAuth, (req, res) => {
    const id = req.params.id;
    const index = state.apps.findIndex((a) => a.id === id);
    if (index === -1) {
      res.status(404).json({error: 'App not found.'});
      return;
    }
    const [removed] = state.apps.splice(index, 1);
    saveState();
    res.json({ok: true, removedId: removed.id, apps: state.apps});
  });

  app.post('/api/contact', (req, res) => {
    const body = req.body as Partial<ContactRecord> | undefined;
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.trim() : '';
    const topic =
      typeof body?.topic === 'string' ? body.topic.trim() : 'General Inquiry';
    const message = typeof body?.message === 'string' ? body.message.trim() : '';

    if (name.length < 2) {
      res
        .status(400)
        .json({error: 'Please enter your name (at least 2 characters).'});
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({error: 'Please enter a valid email address.'});
      return;
    }

    if (message.length < 10) {
      res.status(400).json({
        error: 'Please include a short message (at least 10 characters).',
      });
      return;
    }

    const record: ContactRecord = {
      id: `msg_${Date.now()}`,
      name,
      email,
      topic: topic || 'General Inquiry',
      message,
      submittedAt: new Date().toISOString(),
    };

    contactSubmissions.push(record);

    res.status(201).json({
      success: true,
      receiptId: record.id,
      submittedAt: record.submittedAt,
      message: 'Your message has been received by Videsh Karmakar.',
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // App share pages: /apps/<slug> carries that app's own preview tags, including
    // apps added after the build (which have no static page in dist/apps/).
    app.get(['/apps/:slug', '/apps/:slug.html'], (req, res, next) => {
      const slug = String(req.params.slug).replace(/\.html$/, '');
      const match = state.apps.find(
        (slot) => slugifyAppName(slot.appName, slot.id) === slug && slot.isPopulated !== false,
      );
      if (!match) {
        next();
        return;
      }
      const html = appSharePage(match);
      if (!html) {
        next();
        return;
      }
      res.type('html').set('Cache-Control', 'public, max-age=300').send(html);
    });

    // `extensions` lets /apps/<slug> resolve to the per-app page built for link previews.
    app.use(express.static(DIST_DIR, {extensions: ['html']}));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Videsh Karmakar server running on http://${HOST}:${PORT}`);
    console.log(`Data directory: ${DATA_DIR}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

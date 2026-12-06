import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { openStore } from './store.js';
import {
  readOrCreateSecret,
  resolvePin,
  resolveToken,
  safeEqual,
  signSession,
  verifySession,
  readCookies,
  rateLimit,
} from './auth.js';
import { GAME_TYPES, clampLevel, clampInt } from '../shared/games.js';
import { validateEvent, validatePuzzle } from '../shared/validate.js';
import { summarize, recentDays } from '../shared/stats.js';
import { generatePuzzles } from './openai.js';
import { openV2 } from './v2.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const COOKIE = 'boxy_parent';
const SESSION_MS = 1000 * 60 * 60 * 24 * 30;

function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length) return forwarded.split(',')[0].trim();
  return req.socket.remoteAddress || 'local';
}

function publicState(settings) {
  const types = {};
  for (const type of GAME_TYPES) {
    const row = settings.types[type];
    types[type] = {
      level: row.level,
      locked: row.locked,
      enabled: row.enabled,
      streak: row.streak,
      missStreak: row.missStreak,
      seq: row.seq,
    };
  }
  return { types };
}

function applyProgress(settings, progress) {
  if (!progress || typeof progress !== 'object') return;
  for (const type of GAME_TYPES) {
    const patch = progress[type];
    if (!patch || typeof patch !== 'object') continue;
    const current = settings.types[type];
    if (current.locked) continue;
    const seq = clampInt(patch.seq, 0, 1000000);
    if (seq <= current.seq) continue;
    const level = clampLevel(patch.level);
    if (!level) continue;
    current.level = level;
    current.streak = clampInt(patch.streak, 0, 20);
    current.missStreak = clampInt(patch.missStreak, 0, 20);
    current.seq = seq;
  }
  settings.updatedAt = new Date().toISOString();
}

function parentEvent(action, extra = {}) {
  return {
    id: crypto.randomUUID(),
    ts: new Date().toISOString(),
    kind: 'parent',
    action,
    ...extra,
    receivedAt: new Date().toISOString(),
  };
}

function applyParent(settings, body) {
  const events = [];
  if (typeof body.notes === 'string') {
    const text = body.notes.slice(0, 4000);
    if (text !== settings.notes) {
      if (settings.notes.trim()) {
        settings.notesHistory.push({ ts: new Date().toISOString(), text: settings.notes });
        settings.notesHistory = settings.notesHistory.slice(-50);
      }
      settings.notes = text;
      events.push(parentEvent('note'));
    }
  }
  if (body.types && typeof body.types === 'object') {
    for (const type of GAME_TYPES) {
      const patch = body.types[type];
      if (!patch || typeof patch !== 'object') continue;
      const current = settings.types[type];
      if (patch.level != null) {
        const level = clampLevel(patch.level);
        if (level && level !== current.level) {
          current.level = level;
          current.streak = 0;
          current.missStreak = 0;
          current.seq += 1;
          events.push(parentEvent('set-level', { gameType: type, level }));
        }
      }
      if (typeof patch.locked === 'boolean' && patch.locked !== current.locked) {
        current.locked = patch.locked;
        current.seq += 1;
        events.push(parentEvent('lock', { gameType: type, locked: current.locked }));
      }
      if (typeof patch.enabled === 'boolean' && patch.enabled !== current.enabled) {
        current.enabled = patch.enabled;
        current.seq += 1;
        events.push(parentEvent('enabled', { gameType: type, enabled: current.enabled }));
      }
    }
  }
  settings.updatedAt = new Date().toISOString();
  return events;
}

function stamp(event) {
  const ts = new Date(event.ts).getTime();
  const now = Date.now();
  const safeTs = ts > now + 5 * 60 * 1000 || ts < now - 1000 * 60 * 60 * 24 * 400
    ? new Date(now).toISOString()
    : event.ts;
  return { ...event, ts: safeTs, receivedAt: new Date(now).toISOString() };
}

export function createApp(options = {}) {
  const dataDir = options.dataDir || process.env.DATA_DIR || path.join(root, 'data');
  const store = openStore(dataDir);
  const v2 = openV2(dataDir);
  const secret = options.secret || readOrCreateSecret(dataDir);
  const pin = options.pin || resolvePin(dataDir);
  const token = options.token || resolveToken(dataDir);
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', true);
  app.use(express.json({ limit: '256kb' }));
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; script-src 'self'; connect-src 'self'; manifest-src 'self'; media-src 'self'",
    );
    if (req.path.startsWith('/api')) res.setHeader('Cache-Control', 'no-store');
    next();
  });

  function parentOk(req) {
    const cookies = readCookies(req);
    return verifySession(secret, cookies[COOKIE]);
  }

  function exportOk(req) {
    const header = req.headers.authorization || '';
    const bearer = header.startsWith('Bearer ') ? header.slice(7) : '';
    const query = typeof req.query.token === 'string' ? req.query.token : '';
    return (bearer && safeEqual(bearer, token)) || (query && safeEqual(query, token));
  }

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, child: 'Mark', games: GAME_TYPES });
  });

  app.get('/api/state', (_req, res) => {
    res.json(publicState(store.loadSettings()));
  });

  app.get('/api/extras', (_req, res) => {
    res.json({ puzzles: store.loadExtras() });
  });

  app.post('/api/events', (req, res) => {
    if (rateLimit(`events:${clientIp(req)}`, 240, 60 * 1000)) {
      return res.status(429).json({ ok: false, error: 'too many events' });
    }
    const incoming = Array.isArray(req.body?.events) ? req.body.events.slice(0, 40) : [];
    const accepted = [];
    const rejected = [];
    const stamped = [];
    for (const event of incoming) {
      const error = validateEvent(event);
      if (error) {
        rejected.push({ id: event?.id || null, error });
        continue;
      }
      if (event.kind === 'parent') {
        rejected.push({ id: event.id, error: 'parent events are server-only' });
        continue;
      }
      stamped.push(stamp(event));
      accepted.push(event.id);
    }
    store.appendEvents(stamped);
    const settings = store.loadSettings();
    applyProgress(settings, req.body?.progress);
    store.saveSettings(settings);
    res.json({ ok: true, accepted, rejected, state: publicState(settings) });
  });

  app.post('/api/parent/login', (req, res) => {
    if (rateLimit(`pin:${clientIp(req)}`, 8, 15 * 60 * 1000)) {
      return res.status(429).json({ ok: false, error: 'too many tries' });
    }
    const given = String(req.body?.pin || '');
    if (!safeEqual(given, pin)) return res.status(401).json({ ok: false, error: 'wrong pin' });
    const value = signSession(secret, SESSION_MS);
    const secure = process.env.COOKIE_SECURE === '1' || req.headers['x-forwarded-proto'] === 'https';
    res.setHeader(
      'Set-Cookie',
      `${COOKIE}=${value}; HttpOnly; Path=/; Max-Age=${SESSION_MS / 1000}; SameSite=Lax${secure ? '; Secure' : ''}`,
    );
    res.json({ ok: true });
  });

  app.post('/api/parent/logout', (_req, res) => {
    res.setHeader('Set-Cookie', `${COOKIE}=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax`);
    res.json({ ok: true });
  });

  app.get('/api/parent/dashboard', (req, res) => {
    if (!parentOk(req)) return res.status(401).json({ ok: false, error: 'pin required' });
    const settings = store.loadSettings();
    const events = store.loadEvents();
    const summary = summarize(events, settings);
    const today = typeof req.query.today === 'string' ? req.query.today : '';
    summary.recentDays = recentDays(summary.days, today, 14);
    const recent = events.slice(-40).reverse();
    res.json({
      ok: true,
      child: 'Mark',
      settings: {
        types: settings.types,
        notes: settings.notes,
        notesHistory: settings.notesHistory,
        updatedAt: settings.updatedAt,
      },
      summary,
      recent,
      openai: Boolean(process.env.OPENAI_API_KEY),
    });
  });

  app.post('/api/parent/settings', (req, res) => {
    if (!parentOk(req)) return res.status(401).json({ ok: false, error: 'pin required' });
    const settings = store.loadSettings();
    const events = applyParent(settings, req.body || {});
    store.saveSettings(settings);
    if (events.length) store.appendEvents(events);
    res.json({ ok: true, settings: { types: settings.types, notes: settings.notes, notesHistory: settings.notesHistory } });
  });

  app.post('/api/parent/generate', async (req, res) => {
    if (!parentOk(req)) return res.status(401).json({ ok: false, error: 'pin required' });
    const type = GAME_TYPES.includes(req.body?.type) ? req.body.type : 'math';
    const level = clampLevel(req.body?.level) || 1;
    const lang = req.body?.lang === 'en' ? 'en' : 'ru';
    try {
      const puzzles = await generatePuzzles({ type, level, lang, count: req.body?.count });
      const checked = puzzles.map((puzzle) => ({ puzzle, error: validatePuzzle({ ...puzzle, level: puzzle.level || level }) }));
      res.json({
        ok: true,
        puzzles: checked.filter((row) => !row.error).map((row) => row.puzzle),
        rejected: checked.filter((row) => row.error),
      });
    } catch (error) {
      const status = error.code === 'NO_KEY' ? 400 : 502;
      res.status(status).json({ ok: false, error: error.message });
    }
  });

  app.post('/api/parent/extras', (req, res) => {
    if (!parentOk(req)) return res.status(401).json({ ok: false, error: 'pin required' });
    const incoming = Array.isArray(req.body?.puzzles) ? req.body.puzzles.slice(0, 30) : [];
    const saved = store.loadExtras();
    const ids = new Set(saved.map((puzzle) => puzzle.id));
    const added = [];
    const rejected = [];
    for (const puzzle of incoming) {
      const error = validatePuzzle(puzzle);
      if (error) {
        rejected.push({ id: puzzle?.id || null, error });
        continue;
      }
      if (ids.has(puzzle.id)) continue;
      ids.add(puzzle.id);
      saved.push(puzzle);
      added.push(puzzle.id);
    }
    store.saveExtras(saved);
    res.json({ ok: true, added, rejected, total: saved.length });
  });

  app.get('/api/export', (req, res) => {
    if (!exportOk(req)) return res.status(401).json({ ok: false, error: 'token required' });
    const settings = store.loadSettings();
    const events = store.loadEvents();
    const summary = summarize(events, settings);
    const today = typeof req.query.today === 'string' ? req.query.today : '';
    summary.recentDays = recentDays(summary.days, today, 14);
    res.json({
      child: 'Mark',
      generatedAt: new Date().toISOString(),
      definitions: {
        accuracy: 'correct answer events / (correct + incorrect answer events)',
        avgTimeMs: 'mean milliseconds from showing a puzzle to the correct answer',
        abandonRate: 'puzzles left or idle-timeout with no correct answer / puzzles started',
        solveRate: 'puzzles solved / puzzles started',
        choiceShare: 'home-screen picks of this game / all home-screen picks',
        avgTries: 'mean answer taps on solved puzzles, including the correct one',
        level: 'current adaptive level for this game, unless a parent locked it',
      },
      settings: {
        types: settings.types,
        notes: settings.notes,
        notesHistory: settings.notesHistory,
        updatedAt: settings.updatedAt,
      },
      summary,
      events,
    });
  });

  app.get('/api/v2/state', (_req, res) => {
    const p = v2.profile();
    res.json({ ok: true, char: p.char || null, charName: p.charName || null, levels: p.levels || null, levelsVer: p.levelsVer || 1, trophies: v2.summary().trophies });
  });
  app.post('/api/v2/profile', (req, res) => {
    if (rateLimit(`v2p:${clientIp(req)}`, 60, 60 * 1000)) return res.status(429).json({ ok: false });
    const p = v2.profile();
    const chars = ['kitten', 'bim', 'kaya', 'bip', 'tasya'];
    if (chars.includes(req.body?.char)) p.char = req.body.char;
    if (typeof req.body?.charName === 'string') p.charName = req.body.charName.slice(0, 20);
    v2.saveProfile(p);
    res.json({ ok: true });
  });
  app.post('/api/v2/sessions', (req, res) => {
    if (rateLimit(`v2s:${clientIp(req)}`, 30, 60 * 1000)) return res.status(429).json({ ok: false, error: 'too many' });
    const out = v2.add(req.body);
    res.status(out.ok ? 200 : 400).json(out);
  });
  app.post('/api/v2/progress', (req, res) => {
    if (rateLimit(`v2g:${clientIp(req)}`, 60, 60 * 1000)) return res.status(429).json({ ok: false, error: 'too many' });
    const out = v2.progress(req.body);
    res.status(out.ok ? 200 : 400).json(out);
  });
  app.get('/api/v2/parent', (req, res) => {
    if (!parentOk(req)) return res.status(401).json({ ok: false, error: 'pin required' });
    res.json({ ok: true, ...v2.summary() });
  });
  app.get('/api/v2/export', (req, res) => {
    if (!exportOk(req)) return res.status(401).json({ ok: false, error: 'token required' });
    res.json({
      child: 'Mark', version: 2, generatedAt: new Date().toISOString(),
      definitions: {
        coins: '+2 correct first try without hint, +1 correct on second try or after hint, -1 per wrong tap; per-task score floored at 0',
        tiers: 'p1 = 40-79 small prize, p2 = 80-109 medium, p3 = 110+ big; prize is awarded only at the end of a finished game (all 60 tasks or timer), not for quitting early (quit=true, coins still saved)',
        complete: 'true when all 60 tasks were played (golden trophy)',
        accuracy: 'correct tasks / tasks shown (skips and give-ups count against)',
        levels: 'current adaptive level per section',
        unfinished: 'unfinishedSessions = games left in the middle (status «не закончена»): latest snapshot of log/stats, saved every 5 tasks and when the page is hidden; NOT counted in summary coins/prizes; replaced by the final session if the game ends',
      },
      summary: v2.summary(), sessions: v2.sessions(), unfinishedSessions: v2.unfinished(),
    });
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ ok: false, error: 'not found' });
  });

  return { app, store, pin, token, dataDir };
}

export async function attachClient(app) {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(distDir, { index: false, maxAge: '1h', setHeaders: (res, p) => {
      if (/pool\.json$|manifest\.json$|\.html$|sw\.js$/.test(p)) res.setHeader('Cache-Control', 'no-cache');
    } }));
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
      if (path.extname(req.path)) return res.status(404).end();
      const indexFile = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexFile)) {
        return res.status(503).type('text/plain').send('Build the client first: npm run build');
      }
      res.sendFile(indexFile);
    });
    return;
  }
  const { createServer: createVite } = await import('vite');
  const vite = await createVite({
    configFile: path.join(root, 'vite.config.js'),
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
}

export async function start() {
  const { app, pin, token, dataDir } = createApp();
  await attachClient(app);
  const port = Number(process.env.PORT) || 8787;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Boxy puzzles listening on http://0.0.0.0:${port}`);
    console.log(`Data directory: ${dataDir}`);
    if (!process.env.PARENT_PIN) console.log('Parent PIN is in data/parent-pin.txt (or PARENT_PIN).');
    else console.log('Parent PIN loaded from PARENT_PIN.');
    if (!process.env.STATS_TOKEN) console.log('Stats token is in data/stats-token.txt (or STATS_TOKEN).');
    else console.log('Stats token loaded from STATS_TOKEN.');
    // Touch the values so a mis-set empty string fails loudly at boot, not later.
    if (!pin || !token) console.error('Missing pin or token');
  });
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  start().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}

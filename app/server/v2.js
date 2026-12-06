import fs from 'fs';
import path from 'path';

const SECS = ['rebus', 'math', 'logic', 'jigsaw'];
const CHARS = ['kitten', 'bim', 'kaya', 'bip', 'tasya'];
const num = (v, lo, hi) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : lo; };

export function openV2(dataDir) {
  fs.mkdirSync(dataDir, { recursive: true });
  const sessPath = path.join(dataDir, 'v2-sessions.jsonl');
  const profPath = path.join(dataDir, 'v2-profile.json');
  const partPath = path.join(dataDir, 'v2-partial.json'); // games in progress / abandoned: latest snapshot per game id
  function partials() { try { return JSON.parse(fs.readFileSync(partPath, 'utf8')) || {}; } catch { return {}; } }
  function savePartials(m) { const tmp = `${partPath}.tmp`; fs.writeFileSync(tmp, JSON.stringify(m)); fs.renameSync(tmp, partPath); }
  const ids = new Set();
  function sessions() {
    if (!fs.existsSync(sessPath)) return [];
    const out = [];
    for (const line of fs.readFileSync(sessPath, 'utf8').split('\n')) {
      if (!line.trim()) continue;
      try { out.push(JSON.parse(line)); } catch { /* torn line */ }
    }
    return out;
  }
  sessions().forEach((s) => ids.add(s.id));
  function profile() {
    try { return JSON.parse(fs.readFileSync(profPath, 'utf8')); } catch { return { char: null, charName: null, levels: null }; }
  }
  function saveProfile(p) { const tmp = `${profPath}.tmp`; fs.writeFileSync(tmp, JSON.stringify(p, null, 2)); fs.renameSync(tmp, profPath); }
  function clean(body) {
    if (!body || typeof body !== 'object' || typeof body.id !== 'string' || body.id.length > 80) return null;
    const bySection = {};
    for (const s of SECS) {
      const b = body.bySection?.[s] || {};
      bySection[s] = { done: num(b.done, 0, 200), first: num(b.first, 0, 200), second: num(b.second, 0, 200), wrong: num(b.wrong, 0, 1000), skipped: num(b.skipped, 0, 200), hints: num(b.hints, 0, 200), ms: num(b.ms, 0, 1e8), coins: num(b.coins, 0, 400) };
    }
    const levels = {};
    for (const s of SECS) levels[s] = num(body.levels?.[s], 1, 8);
    const ts = new Date(body.ts || Date.now()); const t = Number.isNaN(ts.getTime()) ? new Date() : ts;
    return {
      id: body.id, ts: t.toISOString(), receivedAt: new Date().toISOString(),
      char: CHARS.includes(body.char) ? body.char : null, charName: typeof body.charName === 'string' ? body.charName.slice(0, 20) : null,
      coins: num(body.coins, 0, 400), tier: ['p1', 'p2', 'p3'].includes(body.tier) ? body.tier : null, tasks: num(body.tasks, 0, 200),
      durationSec: num(body.durationSec, 0, 7200), bonusRounds: num(body.bonusRounds, 0, 5), bySection, levels,
      log: (Array.isArray(body.log) ? body.log : []).slice(0, 150).map((e) => ({ id: String(e.id || '').slice(0, 12), sec: SECS.includes(e.sec) ? e.sec : null, lvl: num(e.lvl, 0, 9), k: String(e.k || '').slice(0, 16), wrong: num(e.wrong, 0, 20), hint: e.hint === true, skipped: e.skipped === true, ms: num(e.ms, 0, 1e7), score: num(e.score, 0, 5), wr: (Array.isArray(e.wr) ? e.wr : []).slice(0, 6).map((x) => String(x).slice(0, 12)) })),
      complete: body.complete === true, quit: body.quit === true, byTimer: body.byTimer === true, bookTasks: num(body.bookTasks, 0, 100), ver: body.ver === 4 ? 4 : body.ver === 3 ? 3 : body.ver === 2 ? 2 : 1,
    };
  }
  function add(body) {
    const rec = clean(body); if (!rec) return { ok: false, error: 'bad session' };
    if (ids.has(rec.id)) return { ok: true, duplicate: true };
    ids.add(rec.id); fs.appendFileSync(sessPath, `${JSON.stringify(rec)}\n`);
    const pm = partials(); if (pm[rec.id]) { delete pm[rec.id]; savePartials(pm); }
    const p = profile(); p.levels = rec.levels; p.levelsVer = rec.ver; if (rec.char) p.char = rec.char; if (rec.charName) p.charName = rec.charName; p.updatedAt = rec.receivedAt; saveProfile(p);
    return { ok: true };
  }
  // snapshot of an unfinished game (every few tasks / when the page is hidden). Never counted in coins or prizes; replaced by the final session.
  function progress(body) {
    const rec = clean(body); if (!rec) return { ok: false, error: 'bad session' };
    if (ids.has(rec.id)) return { ok: true, final: true };
    const pm = partials();
    if (!pm[rec.id] && Object.keys(pm).length >= 200) { const old = Object.values(pm).sort((a, b) => a.receivedAt.localeCompare(b.receivedAt))[0]; delete pm[old.id]; }
    if (pm[rec.id] && pm[rec.id].tasks > rec.tasks) return { ok: true, stale: true };
    pm[rec.id] = { ...rec, tier: null, complete: false, unfinished: true, status: 'не закончена' }; savePartials(pm);
    return { ok: true };
  }
  function unfinished() { return Object.values(partials()).filter((r) => !ids.has(r.id)).sort((a, b) => a.ts.localeCompare(b.ts)); }
  function summary() {
    const list = sessions();
    const sec = Object.fromEntries(SECS.map((s) => [s, { done: 0, correct: 0, firstTry: 0, wrong: 0, skipped: 0, hints: 0, avgSec: null, coins: 0 }]));
    const ms = Object.fromEntries(SECS.map((s) => [s, 0]));
    for (const r of list) for (const s of SECS) { const b = r.bySection[s]; const t = sec[s]; t.done += b.done; t.correct += b.first + b.second; t.firstTry += b.first; t.wrong += b.wrong; t.skipped += b.skipped; t.hints += b.hints; t.coins += b.coins; ms[s] += b.ms; }
    for (const s of SECS) { const t = sec[s]; const solved = t.correct; t.accuracy = t.done ? +(t.correct / t.done).toFixed(3) : null; t.avgSec = t.done ? +(ms[s] / t.done / 1000).toFixed(1) : null; }
    const p = profile();
    return {
      sessions: list.length, totalCoins: list.reduce((n, r) => n + r.coins, 0), bestCoins: list.reduce((n, r) => Math.max(n, r.coins), 0),
      completed: list.filter((r) => r.complete).length, quit: list.filter((r) => r.quit).length,
      trophies: list.filter((r) => r.complete).map((r) => ({ ts: r.ts, coins: r.coins, tier: r.tier })),
      prizeCounts: { p1: list.filter((r) => r.tier === 'p1').length, p2: list.filter((r) => r.tier === 'p2').length, p3: list.filter((r) => r.tier === 'p3').length },
      unfinished: unfinished().length, bySection: sec, currentLevels: p.levels, character: p.char, characterName: p.charName, recent: list.slice(-14).reverse(),
    };
  }
  return { sessions, profile, saveProfile, add, summary, progress, unfinished };
}

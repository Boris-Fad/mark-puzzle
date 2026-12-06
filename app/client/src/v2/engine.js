export const SECS = ['rebus', 'math', 'logic', 'jigsaw'];
export const SEC_INFO = {
  rebus: { name: 'Ребусы', icon: '🧩', color: '#ff8fa3' },
  math: { name: 'Математика', icon: '🔢', color: '#5ec8ff' },
  logic: { name: 'Логика', icon: '🤔', color: '#ffd166' },
  jigsaw: { name: 'Пазлы', icon: '🧱', color: '#8de07a' },
};
export const TIERS = [{ at: 40, id: 'p1', name: 'Маленький приз', icon: '🍬' }, { at: 80, id: 'p2', name: 'Средний приз', icon: '🍫' }, { at: 110, id: 'p3', name: 'Большой приз', icon: '🎁' }];
export const SCALE_MAX = 120;
export const FINAL_FROM = 50; // last 10 tasks = final stretch
export const MAXL = { rebus: 3, math: 7, logic: 5, jigsaw: 6 }; // rebus capped at 3 for now (Boris t351u: keep rebuses easy); jigsaw 5-6 = latin squares, arrow paths, scales
export const SESSION_TASKS = 60;
export const TIME_CAP = 35 * 60; // seconds
export const BONUS_TIME = 5 * 60;
export const BONUS_TASKS = 3;

export function tierOf(coins) {
  let t = null; for (const x of TIERS) if (coins >= x.at) t = x; return t;
}
export function nextTier(coins) { return TIERS.find((x) => coins < x.at) || null; }
export function nearNext(coins) {
  const n = nextTier(coins); return n && n.at - coins <= 10 ? n : null;
}
export function defaultLevels() { return { rebus: 1, math: 1, logic: 2, jigsaw: 2 }; }

export function pickTask(pool, sec, level, seen, hard = false, lastK = null) {
  const list = pool[sec] || [];
  const top = MAXL[sec] || 4;
  const want = hard ? top : level;
  for (const d of hard ? [0, -1, -2] : [0, 1, -1, 2, -2, 3, -3]) {
    const l = Math.min(top, Math.max(1, want + d));
    let cand = list.filter((t) => t.lvl === l && !seen.has(t.id));
    const diff = cand.filter((t) => t.k !== lastK); if (diff.length) cand = diff;
    if (cand.length) return cand[Math.floor(Math.random() * cand.length)];
  }
  const any = list.filter((t) => !seen.has(t.id));
  const src = any.length ? any : list;
  return src[Math.floor(Math.random() * src.length)];
}
// adaptive level per section: 3 fast clean answers in a row = up; 2 struggles (hint/wrong 2+/skip) = down
export function adapt(st, result, fastMs, top = 4, sec = '') {
  const s = { level: st.level, up: st.up || 0, down: st.down || 0 };
  const clean = result.firstTry && !result.hint && result.ms <= fastMs;
  const math = sec === 'math'; // math ramps slower: 4 fast clean answers up (5 before the 2-digit minus 2-digit levels, 4+), 2 slips down
  const bad = result.skipped || result.hint || result.wrong >= (math ? 1 : 2);
  if (clean) { s.up += 1; s.down = 0; } else if (bad) { s.down += 1; s.up = 0; } else { s.up = 0; }
  const need = math ? (st.level >= 3 ? 5 : 4) : 3;
  if (s.up >= need && s.level < top) { s.level += 1; s.up = 0; s.down = 0; }
  if (s.down >= 2 && s.level > 1) { s.level -= 1; s.up = 0; s.down = 0; }
  return s;
}
export function fastFor(level, sec) { if (sec === 'rebus') return 40000; if (sec === 'math') return [0, 14000, 16000, 20000, 24000, 28000, 32000, 36000][level] || 20000; return [0, 9000, 11000, 14000, 18000, 22000, 26000][level] || 12000; }
// scoring: +2 first try, +1 second try or after hint, -1 per wrong; per-task floored at 0
export function taskScore(r) {
  if (r.skipped) return 0;
  const base = r.wrong === 0 && !r.hint ? 2 : 1;
  return Math.max(0, base - r.wrong);
}

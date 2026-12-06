import { speak as deviceSpeak } from '../speech.js';

let manifest = { narr: {}, chars: {} };
let current = null; // currently playing Audio
let token = 0;
let muted = false;

export function loadManifest() {
  return fetch('/audio/manifest.json?v=' + Date.now()).then((r) => r.json()).then((m) => { manifest = m; }).catch(() => {});
}
export function setMuted(v) { muted = v; if (v) stop(); }
export function isMuted() { return muted; }
export function stop() {
  token += 1;
  if (current) { try { current.pause(); } catch { /* ignore */ } current = null; }
  try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
}

// clip availability: manifest.have = list of existing files, manifest.text = texts for device-voice fallback
function owner(char, key) {
  if (key.startsWith('narr/') || key.startsWith('hints/')) return manifest.have?.includes(key) ? 'shared' : null;
  if (manifest.have?.includes(`${char}/${key}`)) return char;
  if (manifest.have?.includes(`kitten/${key}`)) return 'kitten'; // voice not recorded yet for this friend: use the shared kitten voice
  return null;
}
function has(char, key) { return owner(char, key) != null; }
function textOf(char, key) {
  if (key.startsWith('narr/')) return manifest.text?.narr?.[key.slice(5)] || '';
  return manifest.text?.kitten?.[key] || '';
}
function url(char, key) {
  if (key.startsWith('narr/') || key.startsWith('hints/')) return `/audio/${key}.mp3`;
  return `/audio/${owner(char, key)}/${key}.mp3`;
}
function playOne(src, myToken) {
  return new Promise((resolve) => {
    try {
      const a = new Audio(src);
      current = a;
      const done = () => resolve(true);
      setTimeout(done, 15000);
      a.onended = done;
      a.onerror = () => resolve(false);
      const p = a.play();
      if (p && p.catch) p.catch(() => resolve(false));
    } catch { resolve(false); }
  }).then((ok) => { if (myToken !== token) return 'cancel'; return ok; });
}
function deviceOne(text, myToken, lang = 'ru') {
  return new Promise((resolve) => {
    try {
      if (!text || !window.speechSynthesis) return resolve();
      deviceSpeak(text, lang);
      const t0 = Date.now();
      const iv = setInterval(() => {
        if (myToken !== token || !window.speechSynthesis.speaking || Date.now() - t0 > 20000) { clearInterval(iv); resolve(); }
      }, 150);
    } catch { resolve(); }
  });
}

// parts: array of {key, char?, text?, lang?} or a plain key string ('narr/go', 'praise3').
// ONE VOICE RULE: an utterance is played either entirely from recordings, or (when nothing in it is recorded) entirely by the device voice as one sentence.
// A mix of both is never spoken (the text stays on screen), so the voice never switches in the middle of a sentence.
export async function say(parts, char = 'kitten') {
  if (muted) return;
  stop();
  const my = token;
  const ps = parts.map((p) => (typeof p === 'string' ? { key: p } : p)).map((part) => {
    const c = part.char || char;
    const rec = part.key && has(c, part.key) ? c : null;
    return { part, c, rec, text: part.text || (part.key ? textOf(c, part.key) : '') };
  });
  const nRec = ps.filter((x) => x.rec).length;
  if (nRec === ps.length) {
    for (const x of ps) {
      if (my !== token) return;
      const r = await playOne(url(x.c, x.part.key), my);
      if (r === 'cancel') return;
      if (r === false) return; // a broken file: stay silent rather than switch voices
    }
    return;
  }
  if (nRec > 0) return; // mixed: no speech, text is visible
  const text = ps.map((x) => x.text).filter(Boolean).join(' ');
  if (text) await deviceOne(text, my, ps.find((x) => x.part.lang)?.part.lang || 'ru');
}
export function allRecorded(parts, char = 'kitten') {
  return parts.every((p) => { const part = typeof p === 'string' ? { key: p } : p; return part.key && has(part.char || char, part.key); });
}
export function pickKey(prefix, count) {
  return `${prefix}${Math.floor(Math.random() * count)}`;
}
export function keysAvailable(char, prefix, max) {
  let n = 0; while (n < max && has(char, `${prefix}${n}`)) n += 1; return n;
}
const lastVar = {};
// choose a phrasing for a task kind (kind, kind_1 ...), never the same twice in a row; works with or without recordings
export function pickVariant(kind) {
  const texts = manifest.text?.narr || {};
  const keys = [kind]; for (let i = 1; i < 10 && texts[`${kind}_${i}`]; i += 1) keys.push(`${kind}_${i}`);
  const rec = keys.filter((k) => manifest.have?.includes(`narr/${k}`)); // only phrasings that exist in the recorded voice
  const pool = (rec.length ? rec : [kind]).filter((k) => k !== lastVar[kind]);
  const k = pool[Math.floor(Math.random() * pool.length)] || kind;
  lastVar[kind] = k; return k;
}
export function frameKey() {
  const texts = manifest.text?.narr || {}; const ks = Object.keys(texts).filter((k) => /^fr\d+$/.test(k) && manifest.have?.includes(`narr/${k}`));
  return ks.length ? ks[Math.floor(Math.random() * ks.length)] : null;
}
export function textFor(char, key) { return textOf(char, key); }
export function ownVoice(char) { return manifest.have?.some((f) => f.startsWith(`${char}/`)) || false; }
export function unlock() {
  try {
    const a = new Audio('/audio/narr/go.mp3'); a.volume = 0.01; a.play().catch(() => {});
  } catch { /* ignore */ }
  try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; window.speechSynthesis?.speak(u); } catch { /* ignore */ }
}

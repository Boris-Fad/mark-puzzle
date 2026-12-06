export const GAME_TYPES = ['rebus', 'math', 'logic', 'jigsaw'];

export function defaultTypeState() {
  return { level: 1, locked: false, enabled: true, streak: 0, missStreak: 0, seq: 0 };
}

export function defaultSettings() {
  const types = {};
  for (const type of GAME_TYPES) types[type] = defaultTypeState();
  return {
    types,
    notes: '',
    notesHistory: [],
    updatedAt: new Date().toISOString(),
  };
}

export function clampLevel(value) {
  const n = Number(value);
  if (!Number.isInteger(n)) return null;
  if (n < 1 || n > 4) return null;
  return n;
}

export function clampInt(value, min, max) {
  const n = Number(value);
  if (!Number.isInteger(n)) return min;
  return Math.min(max, Math.max(min, n));
}

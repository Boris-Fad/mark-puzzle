import { getBank } from './puzzles/index.js';

export function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function clone(value) {
  if (typeof structuredClone === 'function') return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}

export function choosePuzzle(type, lang, level) {
  const bank = getBank(type, lang);
  const key = `boxy-recent-${type}-${lang}`;
  let recent = [];
  try {
    recent = JSON.parse(localStorage.getItem(key) || '[]');
  } catch {
    recent = [];
  }
  let pool = bank.filter((puzzle) => puzzle.level === level && !recent.includes(puzzle.id));
  if (!pool.length) pool = bank.filter((puzzle) => puzzle.level === level);
  if (!pool.length) pool = bank.filter((puzzle) => Math.abs(puzzle.level - level) <= 1);
  if (!pool.length) pool = bank;
  const puzzle = clone(pool[Math.floor(Math.random() * pool.length)] || bank[0]);
  if (Array.isArray(puzzle.choices)) puzzle.choices = shuffle(puzzle.choices);
  if (Array.isArray(puzzle.items) && (puzzle.kind === 'odd' || puzzle.kind === 'who')) {
    puzzle.items = shuffle(puzzle.items);
  }
  puzzle.roundId = crypto.randomUUID();
  recent = [puzzle.id, ...recent.filter((id) => id !== puzzle.id)].slice(0, 24);
  localStorage.setItem(key, JSON.stringify(recent));
  return puzzle;
}

let pending = null;

export function armGame(type, lang, level) {
  const puzzle = choosePuzzle(type, lang, level);
  pending = { type, puzzle, level };
  return pending;
}

export function takeArm(type) {
  if (pending?.type === type) {
    const value = pending;
    pending = null;
    return value;
  }
  return null;
}

import { revealText } from '@shared/words.js';

export function line(value, lang) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value[lang] || value.ru || value.en || '';
}

export function promptOf(puzzle, lang) {
  return line(puzzle.speak, lang);
}

export function hintOf(puzzle, lang) {
  return line(puzzle.hint, lang);
}

export function revealOf(puzzle, lang) {
  const custom = line(puzzle.reveal, lang);
  if (custom) return custom;
  return revealText(puzzle, lang);
}

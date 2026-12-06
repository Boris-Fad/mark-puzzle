import { GAME_TYPES, clampLevel } from './games.js';

const ID = /^[A-Za-z0-9_-]{8,80}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const OUTCOMES = new Set(['correct', 'incorrect', 'skipped', 'abandoned']);

function bad(message) {
  return message;
}

export function validateEvent(event) {
  if (!event || typeof event !== 'object') return bad('not an object');
  if (!ID.test(event.id || '')) return bad('bad id');
  if (typeof event.ts !== 'string' || Number.isNaN(Date.parse(event.ts))) return bad('bad ts');
  if (!GAME_TYPES.includes(event.gameType) && event.kind !== 'parent') return bad('bad gameType');
  if (event.kind === 'choice') {
    if (!GAME_TYPES.includes(event.gameType)) return bad('bad gameType');
    if (event.lang != null && event.lang !== 'ru' && event.lang !== 'en') return bad('bad lang');
    return null;
  }
  if (event.kind === 'parent') return null;
  if (event.kind !== 'attempt') return bad('bad kind');
  if (typeof event.puzzleId !== 'string' || event.puzzleId.length < 1 || event.puzzleId.length > 80) {
    return bad('bad puzzleId');
  }
  if (!clampLevel(event.level)) return bad('bad level');
  if (!OUTCOMES.has(event.outcome)) return bad('bad outcome');
  if (typeof event.roundId !== 'string' || event.roundId.length < 8 || event.roundId.length > 80) {
    return bad('bad roundId');
  }
  if (typeof event.timeMs !== 'number' || event.timeMs < 0 || event.timeMs > 600000) return bad('bad timeMs');
  if (!Number.isInteger(event.tries) || event.tries < 0 || event.tries > 40) return bad('bad tries');
  if (event.wrongTries != null && (!Number.isInteger(event.wrongTries) || event.wrongTries < 0 || event.wrongTries > 40)) {
    return bad('bad wrongTries');
  }
  if (typeof event.hintUsed !== 'boolean') return bad('bad hintUsed');
  if (typeof event.replayUsed !== 'boolean') return bad('bad replayUsed');
  if (typeof event.selfChosen !== 'boolean') return bad('bad selfChosen');
  if (event.lang !== 'ru' && event.lang !== 'en') return bad('bad lang');
  if (event.localDay != null && !DAY.test(event.localDay)) return bad('bad localDay');
  if (event.final != null && typeof event.final !== 'boolean') return bad('bad final');
  return null;
}

function speechOk(value, lang) {
  if (!value) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (typeof value !== 'object') return false;
  if (lang) return typeof value[lang] === 'string' && value[lang].trim().length > 0;
  return typeof value.ru === 'string' && typeof value.en === 'string' && value.ru.trim() && value.en.trim();
}

const KINDS = new Set([
  'count', 'more', 'add', 'sub', 'pattern', 'balance', 'heavier', 'count-some', 'story',
  'odd', 'sequence', 'who', 'shadow', 'maze',
]);

export function validatePuzzle(puzzle, pictureSet) {
  if (!puzzle || typeof puzzle !== 'object') return 'not an object';
  if (typeof puzzle.id !== 'string' || puzzle.id.length < 3 || puzzle.id.length > 80) return 'bad id';
  if (!clampLevel(puzzle.level)) return 'bad level';
  if (puzzle.lang && puzzle.lang !== 'ru' && puzzle.lang !== 'en') return 'bad lang';
  if (!speechOk(puzzle.speak, puzzle.lang)) return 'speak.ru and speak.en are required';
  if (puzzle.hint && !speechOk(puzzle.hint, puzzle.lang)) return 'bad hint';
  if (puzzle.reveal && !speechOk(puzzle.reveal, puzzle.lang)) return 'bad reveal';

  if (puzzle.mode === 'jigsaw') {
    if (typeof puzzle.scene !== 'string') return 'bad scene';
    if (!Number.isInteger(puzzle.rows) || puzzle.rows < 2 || puzzle.rows > 4) return 'bad rows';
    if (!Number.isInteger(puzzle.cols) || puzzle.cols < 2 || puzzle.cols > 4) return 'bad cols';
    return null;
  }
  if (puzzle.mode === 'tangram') {
    if (!Array.isArray(puzzle.pieces) || puzzle.pieces.length < 2) return 'bad pieces';
    for (const piece of puzzle.pieces) {
      if (!piece || typeof piece.id !== 'string' || typeof piece.shape !== 'string') return 'bad piece';
      for (const key of ['x', 'y', 'w', 'h']) {
        if (typeof piece[key] !== 'number') return 'bad piece box';
      }
    }
    return null;
  }
  if (puzzle.op) {
    if (typeof puzzle.base !== 'string' || typeof puzzle.baseWord !== 'string') return 'bad rebus base';
    if (!Array.isArray(puzzle.choices) || puzzle.choices.length < 3) return 'bad choices';
    if (!puzzle.choices.includes(puzzle.answer)) return 'answer not in choices';
    if (pictureSet && !pictureSet.has(puzzle.base)) return `unknown picture ${puzzle.base}`;
    if (pictureSet) {
      for (const choice of puzzle.choices) {
        if (!pictureSet.has(choice)) return `unknown picture ${choice}`;
      }
    }
    return null;
  }
  if (!KINDS.has(puzzle.kind)) return 'bad kind';
  if (puzzle.kind === 'maze') {
    if (!Array.isArray(puzzle.grid) || !puzzle.grid.length) return 'bad grid';
    return null;
  }
  if (puzzle.answer == null) return 'missing answer';
  return null;
}

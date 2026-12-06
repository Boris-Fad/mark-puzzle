import { rebusPuzzles } from './rebus.js';
import { mathPuzzles } from './math.js';
import { logicPuzzles } from './logic.js';
import { jigsawPuzzles } from './jigsaw.js';

const BASE = {
  rebus: rebusPuzzles,
  math: mathPuzzles,
  logic: logicPuzzles,
  jigsaw: jigsawPuzzles,
};

let extras = [];

export function setExtras(puzzles) {
  extras = Array.isArray(puzzles) ? puzzles : [];
}

export function getBank(type, lang) {
  const builtIn = (BASE[type] || []).filter((puzzle) => !puzzle.lang || puzzle.lang === lang);
  const extra = extras.filter((puzzle) => (puzzle.type === type || puzzle.gameType === type) && (!puzzle.lang || puzzle.lang === lang));
  return [...builtIn, ...extra];
}

export function counts() {
  return {
    rebus: rebusPuzzles.length,
    math: mathPuzzles.length,
    logic: logicPuzzles.length,
    jigsaw: jigsawPuzzles.length,
  };
}

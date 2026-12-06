import test from 'node:test';
import assert from 'node:assert/strict';
import { rebusPuzzles } from '../client/src/puzzles/rebus.js';
import { mathPuzzles } from '../client/src/puzzles/math.js';
import { logicPuzzles } from '../client/src/puzzles/logic.js';
import { jigsawPuzzles, SCENE_NAMES, TANGRAM_SHAPES } from '../client/src/puzzles/jigsaw.js';
import { PICTURE_NAMES } from '../shared/pictures.js';
import { validatePuzzle } from '../shared/validate.js';
import { shortestPath } from '../shared/maze.js';

const pictures = new Set(PICTURE_NAMES);
const shapes = new Set(TANGRAM_SHAPES);
const scenes = new Set(SCENE_NAMES);

function picturesIn(puzzle) {
  const names = [];
  if (puzzle.base) names.push(puzzle.base);
  if (puzzle.picture) names.push(puzzle.picture);
  if (puzzle.target) names.push(puzzle.target);
  for (const choice of puzzle.choices || []) {
    if (typeof choice === 'string') names.push(choice);
    else if (choice?.picture) names.push(choice.picture);
  }
  for (const item of puzzle.items || []) {
    if (typeof item === 'string') names.push(item);
    else if (item?.picture) names.push(item.picture);
  }
  for (const bit of puzzle.visual || []) names.push(bit.picture);
  return names;
}

test('each game has a deep bank across levels', () => {
  const groups = { rebus: rebusPuzzles, math: mathPuzzles, logic: logicPuzzles, jigsaw: jigsawPuzzles };
  for (const [type, list] of Object.entries(groups)) {
    assert.ok(list.length >= 30, `${type} has ${list.length}`);
    for (const level of [1, 2, 3, 4]) {
      assert.ok(list.filter((puzzle) => puzzle.level === level).length >= 4, `${type} level ${level}`);
    }
    const ids = new Set();
    for (const puzzle of list) {
      assert.equal(ids.has(puzzle.id), false, puzzle.id);
      ids.add(puzzle.id);
      const error = validatePuzzle(puzzle, pictures);
      assert.equal(error, null, `${puzzle.id}: ${error}`);
    }
  }
  assert.ok(rebusPuzzles.filter((puzzle) => puzzle.lang === 'ru').length >= 30);
  assert.ok(rebusPuzzles.filter((puzzle) => puzzle.lang === 'en').length >= 24);
});

test('picture answers exist and mazes can be solved', () => {
  const all = [...rebusPuzzles, ...mathPuzzles, ...logicPuzzles];
  for (const puzzle of all) {
    for (const name of picturesIn(puzzle)) {
      assert.equal(pictures.has(name), true, `${puzzle.id} missing picture ${name}`);
    }
    if (Array.isArray(puzzle.choices) && puzzle.answer != null && puzzle.kind !== 'maze') {
      const ids = puzzle.choices.map((choice) => (typeof choice === 'string' ? choice : choice.id));
      if (ids.length && ids.every((id) => id != null) && typeof puzzle.answer !== 'number') {
        assert.equal(ids.includes(puzzle.answer), true, `${puzzle.id} answer`);
      }
    }
    if (puzzle.kind === 'maze') {
      const width = puzzle.grid[0].length;
      for (const row of puzzle.grid) assert.equal(row.length, width, puzzle.id);
      const path = shortestPath(puzzle.grid);
      assert.ok(path && path.length >= 4, `${puzzle.id} unsolvable`);
    }
  }
});

test('jigsaw scenes and tangram shapes are known', () => {
  for (const puzzle of jigsawPuzzles) {
    if (puzzle.mode === 'jigsaw') {
      assert.equal(scenes.has(puzzle.scene), true, puzzle.scene);
      assert.ok(puzzle.rows * puzzle.cols >= 4);
    }
    if (puzzle.mode === 'tangram') {
      assert.ok(puzzle.pieces.length >= 3);
      for (const part of puzzle.pieces) {
        assert.equal(shapes.has(part.shape), true, `${puzzle.id} ${part.shape}`);
        assert.ok(part.x >= -0.02 && part.y >= -0.02, puzzle.id);
        assert.ok(part.x + part.w <= 1.05 && part.y + part.h <= 1.05, `${puzzle.id} ${part.id}`);
      }
    }
  }
});

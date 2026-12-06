import test from 'node:test';
import assert from 'node:assert/strict';
import { applyResult } from '../shared/adapt.js';

const fast = { outcome: 'correct', level: 1, timeMs: 5000, hintUsed: false, wrongTries: 0 };

test('three fast clean solves raise the level', () => {
  let state = { level: 1, streak: 0, missStreak: 0, seq: 0, locked: false, enabled: true };
  state = applyResult(state, fast);
  assert.equal(state.level, 1);
  assert.equal(state.streak, 1);
  state = applyResult(state, fast);
  assert.equal(state.streak, 2);
  state = applyResult(state, fast);
  assert.equal(state.level, 2);
  assert.equal(state.streak, 0);
  assert.equal(state.change, 'up');
});

test('a hint or a slow solve does not count as fast', () => {
  let state = { level: 1, streak: 2, missStreak: 0, seq: 0, locked: false, enabled: true };
  state = applyResult(state, { ...fast, hintUsed: true });
  assert.equal(state.level, 1);
  assert.equal(state.streak, 0);
  assert.equal(state.change, null);
});

test('two give-ups lower the level', () => {
  let state = { level: 3, streak: 2, missStreak: 0, seq: 4, locked: false, enabled: true };
  state = applyResult(state, { outcome: 'abandoned', level: 3, timeMs: 90000, hintUsed: false, wrongTries: 0 });
  assert.equal(state.level, 3);
  assert.equal(state.missStreak, 1);
  state = applyResult(state, { outcome: 'skipped', level: 3, timeMs: 4000, hintUsed: true, wrongTries: 1 });
  assert.equal(state.level, 2);
  assert.equal(state.change, 'down');
  assert.equal(state.missStreak, 0);
});

test('two wrong tries before a correct answer counts as a miss', () => {
  const state = applyResult(
    { level: 2, streak: 0, missStreak: 1, seq: 0, locked: false, enabled: true },
    { outcome: 'correct', level: 2, timeMs: 8000, hintUsed: false, wrongTries: 2 },
  );
  assert.equal(state.level, 1);
  assert.equal(state.change, 'down');
});

test('a locked level stays put', () => {
  const state = applyResult(
    { level: 4, streak: 0, missStreak: 0, seq: 3, locked: true, enabled: true },
    { outcome: 'abandoned', level: 4, timeMs: 1000, hintUsed: false, wrongTries: 0 },
  );
  assert.equal(state.level, 4);
  assert.equal(state.seq, 3);
  assert.equal(state.change, null);
});

test('drag slips do not lower the level', () => {
  const state = applyResult(
    { level: 2, streak: 0, missStreak: 1, seq: 0, locked: false, enabled: true },
    { outcome: 'correct', level: 2, timeMs: 20000, hintUsed: false, wrongTries: 4, drag: true },
  );
  assert.equal(state.level, 2);
  assert.equal(state.change, null);
});

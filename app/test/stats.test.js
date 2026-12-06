import test from 'node:test';
import assert from 'node:assert/strict';
import { summarize, recentDays } from '../shared/stats.js';
import { defaultSettings } from '../shared/games.js';

test('summary reports accuracy, time, choices, and abandons', () => {
  const settings = defaultSettings();
  settings.types.math.level = 2;
  const events = [
    { kind: 'choice', gameType: 'math', id: 'c1' },
    { kind: 'choice', gameType: 'math', id: 'c2' },
    { kind: 'choice', gameType: 'rebus', id: 'c3' },
    {
      kind: 'attempt', gameType: 'math', outcome: 'incorrect', roundId: 'r1', timeMs: 4000,
      localDay: '2026-12-05', puzzleId: 'm', level: 1,
    },
    {
      kind: 'attempt', gameType: 'math', outcome: 'correct', roundId: 'r1', timeMs: 9000,
      wrongTries: 1, localDay: '2026-12-05', puzzleId: 'm', level: 1,
    },
    {
      kind: 'attempt', gameType: 'math', outcome: 'abandoned', roundId: 'r2', timeMs: 90000,
      localDay: '2026-12-05', puzzleId: 'm2', level: 1,
    },
  ];
  const summary = summarize(events, settings);
  assert.equal(summary.byType.math.correct, 1);
  assert.equal(summary.byType.math.incorrect, 1);
  assert.equal(summary.byType.math.accuracy, 0.5);
  assert.equal(summary.byType.math.avgTimeMs, 9000);
  assert.equal(summary.byType.math.started, 2);
  assert.equal(summary.byType.math.solved, 1);
  assert.equal(summary.byType.math.abandonRate, 0.5);
  assert.equal(summary.byType.math.avgTries, 2);
  assert.equal(summary.byType.math.level, 2);
  assert.equal(summary.byType.math.choices, 2);
  assert.equal(summary.byType.math.choiceShare, 2 / 3);
  assert.equal(summary.byType.rebus.choiceShare, 1 / 3);
  assert.equal(summary.days[0].day, '2026-12-05');
  assert.equal(summary.days[0].byType.math.correct, 1);
  const recent = recentDays(summary.days, '2026-12-05', 3);
  assert.equal(recent.length, 3);
  assert.equal(recent[2].day, '2026-12-05');
  assert.equal(recent[2].byType.math.abandoned, 1);
});

import { GAME_TYPES } from './games.js';

function emptyType(settingsType) {
  return {
    correct: 0,
    incorrect: 0,
    skipped: 0,
    abandoned: 0,
    choices: 0,
    correctTimes: [],
    level: settingsType?.level ?? 1,
    enabled: settingsType?.enabled !== false,
    locked: !!settingsType?.locked,
  };
}

function blankDay() {
  const byType = {};
  for (const type of GAME_TYPES) {
    byType[type] = { correct: 0, incorrect: 0, skipped: 0, abandoned: 0 };
  }
  return byType;
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

/**
 * accuracy: correct answer taps / (correct + incorrect taps).
 * Drag puzzles log a single finishing attempt, so their accuracy is
 * "finished correctly" and mis-drags are reported as avgTries.
 * solveRate: puzzles with a correct attempt / puzzles started.
 * abandonRate: puzzles left without a correct answer / puzzles started.
 * avgTimeMs: mean time from show to the correct answer.
 * choiceShare: how often this game was picked on the home screen.
 */
export function summarize(events, settings) {
  const byType = {};
  for (const type of GAME_TYPES) byType[type] = emptyType(settings.types?.[type]);

  const rounds = new Map();
  const dayMap = new Map();
  let choiceTotal = 0;

  for (const event of events) {
    if (event.kind === 'choice') {
      if (!byType[event.gameType]) continue;
      byType[event.gameType].choices += 1;
      choiceTotal += 1;
      continue;
    }
    if (event.kind !== 'attempt') continue;
    const bucket = byType[event.gameType];
    if (!bucket) continue;
    if (event.outcome === 'correct') {
      bucket.correct += 1;
      if (typeof event.timeMs === 'number') bucket.correctTimes.push(event.timeMs);
    } else if (event.outcome === 'incorrect') bucket.incorrect += 1;
    else if (event.outcome === 'skipped') bucket.skipped += 1;
    else if (event.outcome === 'abandoned') bucket.abandoned += 1;

    const day = event.localDay || String(event.ts || '').slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(day)) {
      if (!dayMap.has(day)) dayMap.set(day, blankDay());
      const cell = dayMap.get(day)[event.gameType];
      if (cell && event.outcome) cell[event.outcome] += 1;
    }

    if (!event.roundId) continue;
    let round = rounds.get(event.roundId);
    if (!round) {
      round = {
        gameType: event.gameType,
        correct: false,
        abandoned: false,
        skipped: false,
        wrongTries: 0,
        timeMs: null,
      };
      rounds.set(event.roundId, round);
    }
    if (event.outcome === 'correct') {
      round.correct = true;
      round.timeMs = event.timeMs;
      if (Number.isInteger(event.wrongTries)) round.wrongTries = event.wrongTries;
    } else if (event.outcome === 'incorrect') {
      round.wrongTries += 1;
    } else if (event.outcome === 'abandoned') round.abandoned = true;
    else if (event.outcome === 'skipped') round.skipped = true;
  }

  for (const type of GAME_TYPES) {
    const bucket = byType[type];
    const answered = bucket.correct + bucket.incorrect;
    bucket.accuracy = answered ? bucket.correct / answered : null;
    bucket.avgTimeMs = bucket.correctTimes.length
      ? Math.round(bucket.correctTimes.reduce((sum, n) => sum + n, 0) / bucket.correctTimes.length)
      : null;
    delete bucket.correctTimes;
    bucket.choiceShare = choiceTotal ? bucket.choices / choiceTotal : null;

    const typeRounds = [...rounds.values()].filter((round) => round.gameType === type);
    const started = typeRounds.length;
    const solved = typeRounds.filter((round) => round.correct).length;
    const abandonedRounds = typeRounds.filter((round) => round.abandoned && !round.correct).length;
    const skippedRounds = typeRounds.filter((round) => round.skipped && !round.correct).length;
    bucket.started = started;
    bucket.solved = solved;
    bucket.skippedRounds = skippedRounds;
    bucket.solveRate = started ? solved / started : null;
    bucket.abandonRate = started ? abandonedRounds / started : null;
    const solvedRounds = typeRounds.filter((round) => round.correct);
    bucket.avgTries = solvedRounds.length
      ? round1(solvedRounds.reduce((sum, round) => sum + (round.wrongTries || 0) + 1, 0) / solvedRounds.length)
      : null;
  }

  const days = [...dayMap.entries()]
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([day, dayByType]) => ({ day, byType: dayByType }));

  return { byType, days, totalEvents: events.length, choiceTotal };
}

export function recentDays(days, today, count = 14) {
  const map = new Map(days.map((day) => [day.day, day.byType]));
  const end = /^\d{4}-\d{2}-\d{2}$/.test(today || '') ? today : new Date().toISOString().slice(0, 10);
  const [y, m, d] = end.split('-').map(Number);
  const cursor = new Date(Date.UTC(y, m - 1, d));
  const out = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const dt = new Date(cursor);
    dt.setUTCDate(cursor.getUTCDate() - i);
    const key = dt.toISOString().slice(0, 10);
    out.push({ day: key, byType: map.get(key) || blankDay() });
  }
  return out;
}

/** Fast, clean solves raise the level. Struggles and give-ups lower it. */

const FAST_MS = { 1: 22000, 2: 28000, 3: 36000, 4: 45000 };

export function isFast({ level, timeMs, hintUsed, wrongTries, drag }) {
  if (hintUsed) return false;
  const slips = wrongTries || 0;
  // A dragged puzzle can slip a couple of times and still be a clean solve.
  if (slips > (drag ? 2 : 0)) return false;
  if (typeof timeMs !== 'number' || timeMs < 600) return false;
  return timeMs <= (FAST_MS[level] || 30000);
}

/**
 * @returns {'fast'|'miss'|'neutral'}
 * A miss is a skip, an abandon, or a tapped puzzle that needed two or more wrong tries.
 * Drag puzzles (jigsaws, mazes) count slips against a fast streak, but do not lower the level.
 * A slow or hinted correct answer is neutral: it neither raises nor lowers.
 */
export function classify(result) {
  if (result.outcome === 'skipped' || result.outcome === 'abandoned') return 'miss';
  if (result.outcome === 'correct') {
    if (!result.drag && (result.wrongTries || 0) >= 2) return 'miss';
    if (isFast(result)) return 'fast';
    return 'neutral';
  }
  return 'neutral';
}

export function applyResult(state, result) {
  const base = {
    level: state.level,
    locked: !!state.locked,
    enabled: state.enabled !== false,
    streak: state.streak || 0,
    missStreak: state.missStreak || 0,
    seq: state.seq || 0,
    change: null,
  };
  if (base.locked) return base;
  const kind = classify(result);
  if (kind === 'fast') {
    base.streak += 1;
    base.missStreak = 0;
    if (base.streak >= 3 && base.level < 4) {
      base.level += 1;
      base.streak = 0;
      base.change = 'up';
    }
  } else if (kind === 'miss') {
    base.streak = 0;
    base.missStreak += 1;
    if (base.missStreak >= 2 && base.level > 1) {
      base.level -= 1;
      base.missStreak = 0;
      base.change = 'down';
    }
  } else {
    base.streak = 0;
  }
  if (base.change) base.seq += 1;
  else if (kind !== 'neutral' || result.outcome === 'correct') {
    // Persist streak movement so a reload does not forget a 2-fast streak.
    base.seq += 1;
  }
  return base;
}

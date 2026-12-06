import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { createApp } from '../server/index.js';

async function listen(app) {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  return { server, port, base: `http://127.0.0.1:${port}` };
}

function cookieFrom(response) {
  const raw = typeof response.headers.getSetCookie === 'function' ? response.headers.getSetCookie() : [];
  return raw.map((row) => row.split(';')[0]).join('; ');
}

test('events, parent pin, dashboard, and token export', async () => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'boxy-'));
  const pin = '2468';
  const token = 'test-token-mark-stats';
  const { app } = createApp({ dataDir, pin, token, secret: 'test-secret-value-123' });
  const { server, base } = await listen(app);
  try {
    const health = await fetch(`${base}/api/health`);
    assert.equal((await health.json()).ok, true);

    const denied = await fetch(`${base}/api/export`);
    assert.equal(denied.status, 401);

    const badLogin = await fetch(`${base}/api/parent/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: '0000' }),
    });
    assert.equal(badLogin.status, 401);

    const login = await fetch(`${base}/api/parent/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin }),
    });
    assert.equal(login.status, 200);
    const cookie = cookieFrom(login);
    assert.match(cookie, /boxy_parent=/);

    const dashLocked = await fetch(`${base}/api/parent/dashboard`);
    assert.equal(dashLocked.status, 401);

    const roundId = 'round-math-0001';
    const posted = await fetch(`${base}/api/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        events: [
          {
            id: 'choice-math-0001',
            ts: '2026-12-05T12:00:00.000Z',
            kind: 'choice',
            gameType: 'math',
            lang: 'ru',
            localDay: '2026-12-05',
          },
          {
            id: 'attempt-math-wrong',
            ts: '2026-12-05T12:00:04.000Z',
            kind: 'attempt',
            gameType: 'math',
            puzzleId: 'math-add-01',
            level: 1,
            outcome: 'incorrect',
            roundId,
            timeMs: 4000,
            tries: 1,
            wrongTries: 1,
            hintUsed: false,
            replayUsed: true,
            selfChosen: true,
            lang: 'ru',
            localDay: '2026-12-05',
            final: false,
          },
          {
            id: 'attempt-math-ok',
            ts: '2026-12-05T12:00:09.000Z',
            kind: 'attempt',
            gameType: 'math',
            puzzleId: 'math-add-01',
            level: 1,
            outcome: 'correct',
            roundId,
            timeMs: 9000,
            tries: 2,
            wrongTries: 1,
            hintUsed: false,
            replayUsed: true,
            selfChosen: true,
            lang: 'ru',
            localDay: '2026-12-05',
            final: true,
          },
        ],
        progress: { math: { level: 1, streak: 0, missStreak: 0, seq: 1 } },
      }),
    });
    const postedJson = await posted.json();
    assert.equal(postedJson.ok, true);
    assert.equal(postedJson.accepted.length, 3);

    const again = await fetch(`${base}/api/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        events: [
          {
            id: 'attempt-math-ok',
            ts: '2026-12-05T12:00:09.000Z',
            kind: 'attempt',
            gameType: 'math',
            puzzleId: 'math-add-01',
            level: 1,
            outcome: 'correct',
            roundId,
            timeMs: 9000,
            tries: 2,
            wrongTries: 1,
            hintUsed: false,
            replayUsed: true,
            selfChosen: true,
            lang: 'ru',
            final: true,
          },
        ],
      }),
    });
    const againJson = await again.json();
    assert.equal(againJson.accepted.length, 1);

    const dash = await fetch(`${base}/api/parent/dashboard?today=2026-12-05`, { headers: { Cookie: cookie } });
    const dashJson = await dash.json();
    assert.equal(dashJson.summary.byType.math.correct, 1);
    assert.equal(dashJson.summary.byType.math.incorrect, 1);
    assert.equal(dashJson.summary.byType.math.accuracy, 0.5);
    assert.equal(dashJson.summary.byType.math.choices, 1);
    assert.equal(dashJson.summary.totalEvents, 3);

    const saved = await fetch(`${base}/api/parent/settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        notes: 'Mark liked the moon puzzle.',
        types: { rebus: { level: 3, locked: true, enabled: false } },
      }),
    });
    assert.equal(saved.status, 200);

    const state = await fetch(`${base}/api/state`);
    const stateJson = await state.json();
    assert.equal(stateJson.types.rebus.level, 3);
    assert.equal(stateJson.types.rebus.locked, true);
    assert.equal(stateJson.types.rebus.enabled, false);

    const ignored = await fetch(`${base}/api/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ progress: { rebus: { level: 1, streak: 0, missStreak: 0, seq: 9 } } }),
    });
    const ignoredJson = await ignored.json();
    assert.equal(ignoredJson.state.types.rebus.level, 3);

    const exported = await fetch(`${base}/api/export`, { headers: { Authorization: `Bearer ${token}` } });
    const body = await exported.json();
    assert.equal(body.child, 'Mark');
    assert.equal(body.settings.notes, 'Mark liked the moon puzzle.');
    assert.equal(body.summary.byType.math.avgTimeMs, 9000);
    assert.equal(body.events.length, 7);
    assert.equal(body.settings.pin, undefined);
    assert.equal(JSON.stringify(body).includes(token), false);
    assert.equal(JSON.stringify(body).includes(pin), false);

    const byQuery = await fetch(`${base}/api/export?token=${token}`);
    assert.equal(byQuery.status, 200);

    const generate = await fetch(`${base}/api/parent/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({ type: 'math', level: 1, lang: 'ru', count: 1 }),
    });
    assert.equal(generate.status, 400);
  } finally {
    server.close();
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
});

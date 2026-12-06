// Round-3 end-to-end: full 60-task game on the local server (port 8799) with all task kinds incl. multiple-choice rebuses,
// checks coins, new kinds, unfinished-game snapshots and that the final session replaces the snapshot. Usage: node e2e3.mjs [quit]
import { chromium } from '/workspace/mark-v2/app/node_modules/playwright/index.mjs';
import fs from 'fs';
const BASE = 'http://localhost:8799';
const pool = JSON.parse(fs.readFileSync('/workspace/mark-v2/bank/pool.json', 'utf8'));
const ALL = Object.values(pool).flat().filter((t) => t && t.opts && t.opts.length);
const key = (o, s) => JSON.stringify(o) + JSON.stringify(s || []);
const by = new Map(); for (const t of ALL) by.set(key(t.opts, t.show), t);
const mcs = pool.rebus.filter((t) => t.k === 'book' || t.k === 'pos');
const QUIT = process.argv[2] === 'quit';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await b.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true }); const p = await ctx.newPage();
const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
await p.addInitScript(() => { if (!localStorage.getItem('mark2-profile')) localStorage.setItem('mark2-profile', JSON.stringify({ ver: 4, char: 'kitten', names: {}, levels: { rebus: 1, math: 2, logic: 5, jigsaw: 4 }, sessions: [], trophies: [], bookDone: 5 })); });
await p.goto(BASE + '/'); await p.waitForTimeout(700);
if (await p.locator('text=Поехали!').count()) { await p.click('text=Поехали!'); await p.waitForTimeout(400); }
await p.click('text=Играть'); await p.waitForTimeout(900);
let n = 0, expected = 0, loops = 0; const kinds = {}; const lv = {};
while (loops++ < 2000 && n < 70) {
  if (await p.locator('text=Ещё раз').count()) break;
  if (await p.locator('.prize-banner >> text=Хватит').count()) { await p.click('text=Хватит'); await p.waitForTimeout(2500); continue; }
  if (QUIT && n === 7) break;
  if (await p.locator('.ch-grid').count()) {
    const words = (await p.locator('.ch-word span:last-child').allInnerTexts()).map((x) => x.toLowerCase());
    const t = mcs.find((x) => JSON.stringify(x.opts) === JSON.stringify(words));
    if (!t) { await p.waitForTimeout(300); continue; }
    n++; kinds[t.k] = (kinds[t.k] || 0) + 1; lv['rebus' + t.lvl] = (lv['rebus' + t.lvl] || 0) + 1; expected += 2;
    await p.locator('.ch-word', { hasText: new RegExp(t.answer.toUpperCase() + '$') }).first().click();
    await p.waitForTimeout(500);
    for (let i = 0; i < 30 && await p.locator('.rv').count(); i++) { if (await p.locator('.rv .rb-next').count()) await p.locator('.rv .rb-next').click().catch(() => {}); await p.waitForTimeout(250); }
    await p.waitForTimeout(800); continue;
  }
  const opts = await p.locator('.opt').allInnerTexts();
  if (!opts.length) { await p.waitForTimeout(300); continue; }
  if (await p.locator('.opt.right').count()) { await p.waitForTimeout(300); continue; }
  const show = await p.evaluate(() => [...document.querySelectorAll('.show .trow')].map((r) => [...r.querySelectorAll('.tok')].map((x) => x.textContent)));
  const t = by.get(key(opts, show)) || ALL.find((x) => JSON.stringify(x.opts) === JSON.stringify(opts) && !['odd', 'more', 'less'].includes(x.k) === false) || ALL.find((x) => JSON.stringify(x.opts) === JSON.stringify(opts));
  if (!t) { console.log('no match', opts, JSON.stringify(show)); await p.waitForTimeout(400); continue; }
  n++; kinds[t.k] = (kinds[t.k] || 0) + 1;
  const sec = Object.keys(pool).find((s) => pool[s].includes(t)); lv[sec + t.lvl] = (lv[sec + t.lvl] || 0) + 1;
  const w = Math.random() < 0.2 ? 1 : 0;
  if (w) { const wi = opts.findIndex((_, i) => i !== t.ans); await p.locator('.opt').nth(wi).click(); await p.waitForTimeout(150); }
  expected += w ? 0 : 2;
  await p.locator('.opt').nth(t.ans).click();
  await p.waitForTimeout(2000);
}
const part = () => { try { return JSON.parse(fs.readFileSync('/tmp/v2data/v2-partial.json', 'utf8')); } catch { return {}; } };
if (QUIT) {
  await p.waitForTimeout(500); const before = Object.values(part()).map((r) => r.tasks);
  await p.close({ runBeforeUnload: true }); await new Promise((r) => setTimeout(r, 1500));
  const after = Object.values(part()).sort((a, c) => a.receivedAt.localeCompare(c.receivedAt)).pop();
  console.log('QUIT test: snapshots tasks before close', JSON.stringify(before), 'latest snapshot after close: tasks', after?.tasks, 'status', after?.status, 'tier', after?.tier, 'log', after?.log?.length);
} else {
  await p.waitForTimeout(2500);
  const coins = await p.evaluate(() => document.body.innerText.match(/(\d+)\s*🪙/)?.[1]);
  console.log('tasks played', n, 'expected coins', expected, 'end screen', await p.locator('text=Ещё раз').count() > 0);
  console.log('kinds', JSON.stringify(kinds)); console.log('levels', JSON.stringify(lv));
  const sess = fs.readFileSync('/tmp/v2data/v2-sessions.jsonl', 'utf8').trim().split('\n').map((l) => JSON.parse(l)).pop();
  console.log('last session on server: tasks', sess.tasks, 'coins', sess.coins, 'complete', sess.complete, 'log', sess.log.length, 'still in partials:', !!part()[sess.id]);
  await p.screenshot({ path: '/workspace/mark-v2/shots/r3_end.png' });
}
console.log('errors', JSON.stringify(errs)); await b.close();

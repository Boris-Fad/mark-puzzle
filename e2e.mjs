import { chromium } from '/workspace/mark-v2/app/node_modules/playwright/index.mjs';
import fs from 'fs';
const pool = JSON.parse(fs.readFileSync('/workspace/mark-v2/bank/pool.json', 'utf8'));
const all = Object.values(pool).flat().filter((t) => t && t.opts);
const key = (o) => JSON.stringify(o);
const byOpts = new Map(); for (const t of all) byOpts.set(key(t.opts) + key(t.show), t);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const p = await (await b.newContext({ viewport: { width: 1180, height: 820 } })).newPage();
const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
await p.goto('http://localhost:8799/'); await p.waitForTimeout(600);
await p.click('text=Поехали!'); await p.waitForTimeout(400);
if (await p.locator('.pick-card').count()) { await p.click('.pick-card >> nth=0'); await p.click('text=Это мой друг'); await p.click('text=Пропустить'); }
await p.click('text=Играть'); await p.waitForTimeout(800);
process.on('uncaughtException', async (e) => { console.log('FAIL', String(e).slice(0,200)); await p.screenshot({ path: 'shots/fail.png' }); console.log(await p.evaluate(() => document.body.innerText.slice(0,300))); process.exit(1); });
let expected = 0, bonusClicked = false, n = 0, shots = 0;
while (n < 100) {
  if (await p.locator('text=Ещё раз').count()) break;
  if (await p.locator('.prize-banner >> text=Хватит').count()) { await p.click('text=Хватит'); await p.waitForTimeout(2500); continue; }
  await p.waitForSelector('[aria-label=Подсказка]:not([disabled])', { timeout: 8000 }).catch(() => {});
  const opts = await p.locator('.opt').allInnerTexts();
  if (!opts.length) { await p.waitForTimeout(300); continue; }
  const show = await p.evaluate(() => [...document.querySelectorAll('.show .trow')].map((r) => [...r.querySelectorAll('.tok')].map((x) => x.textContent)));
  const t = byOpts.get(key(opts) + key(show)) || all.find((x) => key(x.opts) === key(opts));
  if (!t) { console.log('no match', opts, show); await p.waitForTimeout(500); continue; }
  if (!bonusClicked && await p.locator('.bonus-btn').count()) { await p.screenshot({ path: 'shots/bonus.png' }); await p.click('.bonus-btn', { force: true }); bonusClicked = true; console.log('bonus clicked at task', n); }
  const r = Math.random(); n += 1;
  const wrongIdx = opts.findIndex((_, i) => i !== t.ans);
  let w = 0, hint = false, skip = false;
  if (r < 0.08) skip = true; else if (r < 0.18) hint = true; else if (r < 0.40) w = 1 + (Math.random() < .3 ? 1 : 0);
  w = Math.min(w, opts.length - 1);
  if (skip) { await p.click('[aria-label=Пропустить]'); await p.waitForTimeout(500); continue; }
  if (hint) { await p.click('[aria-label=Подсказка]'); await p.waitForTimeout(200); }
  for (let k = 0, idxs = [...opts.keys()].filter((i) => i !== t.ans); k < w; k++) { await p.locator('.opt').nth(idxs[k]).click(); await p.waitForTimeout(150); }
  if (shots < 2 && w) { await p.screenshot({ path: `shots/wrong${shots++}.png` }); }
  expected += (hint || w) ? Math.max(0, 1 - w) : 2;
  await p.locator('.opt').nth(t.ans).click();
  await p.waitForTimeout(1900);
}
console.log('tasks played', n, 'expected coins (non-skipped)', expected);
await p.waitForTimeout(2500);
await p.screenshot({ path: 'shots/end.png' });
console.log('errors', JSON.stringify(errs));
await b.close();

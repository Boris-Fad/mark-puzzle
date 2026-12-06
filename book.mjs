import { chromium } from '/workspace/mark-v2/app/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const p = await (await b.newContext({ viewport: { width: 1180, height: 820 } })).newPage();
const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
await p.goto('http://localhost:8801/'); await p.waitForTimeout(800);
await p.click('text=Поехали!'); await p.waitForTimeout(400);
if (await p.locator('.pick-card').count()) { await p.click('.pick-card >> nth=0'); await p.click('text=Это мой друг'); await p.click('text=Пропустить'); }
await p.click('text=Играть'); await p.waitForTimeout(1000);
const pool = await (await fetch('http://localhost:8801/v2/pool.json')).json();
const ALL = Object.values(pool).flat().filter((t) => t && t.opts && t.opts.length);
const books = pool.rebus.filter((t) => t.k === 'book'); let seen = 0, shots = 0, n = 0;
while (n < 200 && seen < 1) {
  if (await p.locator('text=Ещё раз').count()) break;
  await p.waitForTimeout(500);
  if (await p.locator('.rb-wrap').count()) {
    // find which task by pictures
    const pics = await p.evaluate(() => [...document.querySelectorAll('.rb-emoji')].map((x) => x.textContent));
    const t = books.find((x) => x.parts.length === pics.length && x.parts.every((q) => pics.includes(q.pic)));
    if (!t) { console.log('book unmatched', pics); await p.screenshot({ path: 'shots/bk_un.png' }); break; }
    if (shots < 4) await p.screenshot({ path: `shots/bk_${shots++}a.png` });
    const ans = t.answer.toUpperCase();
    // guided narration may block; wait for keys enabled
    for (let g = 0; g < 14 && !(await p.locator('.rb-key').count()); g++) { await p.locator('text=Дальше').first().click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(500); if (shots < 8 && g === 2) await p.screenshot({ path: `shots/bk_${shots++}m.png` }); }
    await p.waitForSelector('.rb-key', { timeout: 10000 });
    for (const ch of ans) { await p.locator('.rb-key', { hasText: new RegExp('^' + ch + '$') }).first().click({ timeout: 5000 }).catch(async () => { console.log('missing key', ch, t.answer); }); await p.waitForTimeout(120); }
    await p.waitForTimeout(600); if (shots < 8) await p.screenshot({ path: `shots/bk_${shots++}b.png` });
    seen++; console.log('solved', t.answer, t.lvl); await p.waitForTimeout(3000);
  } else {
    const ot = await p.locator('.opt').allInnerTexts();
    if (ot.length) {
      const show = await p.evaluate(() => [...document.querySelectorAll('.show .trow')].map((r) => [...r.querySelectorAll('.tok')].map((x) => x.textContent)));
      const t = ALL.find((x) => x.opts && JSON.stringify(x.opts) === JSON.stringify(ot) && JSON.stringify(x.show) === JSON.stringify(show)) || ALL.find((x) => JSON.stringify(x.opts) === JSON.stringify(ot));
      if (t) { console.log('opt task', t.k, t.lvl, JSON.stringify(t.show)); await p.locator('.opt').nth(t.ans).click({ timeout: 3000 }).catch(() => {}); n++; await p.waitForTimeout(1800); }
      else { console.log('nomatch', ot); n++; await p.locator('.opt').nth(0).click().catch(() => {}); }
    }
  }
}
await p.click('text=✖').catch(() => {}); await p.waitForTimeout(500); await p.click('button.alt').catch(() => {}); await p.waitForTimeout(2500);
console.log('errors', errs.slice(0, 3), 'seen', seen, 'n', n, (await p.evaluate(() => document.body.innerText.slice(0, 200))).replace(/\n/g, ' '));
await b.close();

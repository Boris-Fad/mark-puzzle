// iPad-size screenshots of round-3 task kinds (pool is replaced by one task so it shows first)
import { chromium } from '/workspace/mark-v2/app/node_modules/playwright/index.mjs';
import fs from 'fs';
const pool = JSON.parse(fs.readFileSync('/workspace/mark-v2/bank/pool.json', 'utf8'));
const all = Object.values(pool).flat();
const pick = (k, l, f = () => true) => all.find((t) => t.k === k && t.lvl === l && f(t));
const T = { seat1: pick('seat', 1), seat5b: pick('seat', 5, (t) => t.mode === 'b'), seat5q: pick('seat', 5, (t) => t.mode === 'q' && t.show[0].length === 6), trick: pick('trick', 4), latin6: pick('latin', 6), path6: pick('path', 6), diff4: pick('diff', 4), scale6: pick('scale', 6), rebus1: pick('book', 1) };
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const errs = [];
for (const [vpn, vp] of [['land', { width: 1180, height: 820 }], ['port', { width: 820, height: 1180 }]]) {
  for (const [name, t] of Object.entries(T)) {
    if (!t) { console.log('missing', name); continue; }
    const ctx = await b.newContext({ viewport: vp, hasTouch: true }); const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(String(e)));
    await p.addInitScript(() => { localStorage.setItem('mark2-profile', JSON.stringify({ ver: 4, char: 'kitten', names: {}, levels: { rebus: 1, math: 1, logic: 5, jigsaw: 4 }, sessions: [], trophies: [], bookDone: 9 })); localStorage.setItem('mark2-kinds', JSON.stringify({ seat: 9, trick: 9, latin: 9, path: 9, diff: 9, scale: 9 })); });
    await p.route('**/v2/pool.json*', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ rebus: [t], math: [t], logic: [t], jigsaw: [t], cats: [] }) }));
    await p.goto(process.argv[2] || 'http://localhost:8799/'); await p.waitForTimeout(700);
    if (await p.locator('text=Поехали!').count()) { await p.click('text=Поехали!'); await p.waitForTimeout(400); }
    await p.click('text=Играть'); await p.waitForTimeout(1500);
    const over = await p.evaluate(() => { const el = document.querySelector('.v2-board'); return el ? el.scrollHeight - el.clientHeight : -1; });
    await p.screenshot({ path: `/workspace/mark-v2/shots/r3_${vpn}_${name}.png` });
    console.log(vpn, name, 'overflow', over);
    await ctx.close();
  }
}
console.log('errors', JSON.stringify(errs)); await b.close();

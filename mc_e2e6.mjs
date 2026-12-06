import { chromium } from '/workspace/mark-v2/app/node_modules/playwright/index.mjs';
import fs from 'fs';
const vp = process.argv[2] === 'portrait' ? { width: 820, height: 1180 } : { width: 1180, height: 820 };
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const p = await (await b.newContext({ viewport: vp, hasTouch: true })).newPage();
await p.addInitScript(()=>{window.__ev=[];const t0=performance.now();new MutationObserver(()=>{const has=!!document.querySelector('.rv');const l=window.__ev;if(!l.length||l[l.length-1][0]!==has)l.push([has,Math.round(performance.now())]);}).observe(document,{subtree:true,childList:true});});
const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
const pool = JSON.parse(fs.readFileSync('/workspace/mark-v2/out/pool2.json', 'utf8'));
const ALL = Object.values(pool).flat().filter((t) => t && t.opts && t.opts.length);
const mcs = pool.rebus.filter((t) => t.k === 'book' || t.k === 'pos');
await p.goto('http://localhost:8801/'); await p.waitForTimeout(800);
await p.click('text=Поехали!'); await p.waitForTimeout(400);
if (await p.locator('.pick-card').count()) { await p.click('.pick-card >> nth=0'); await p.click('text=Это мой друг'); await p.click('text=Пропустить'); }
await p.click('text=Играть'); await p.waitForTimeout(1000);
let seen = 0, n = 0, shots = 0; const kinds = {};
while (n < 900 && seen < 3) {
  n++; await p.waitForTimeout(400);
  if (await p.locator('text=Ещё раз').count()) break;
  if (await p.locator('.ch-grid').count()) {
    const opts = (await p.locator('.ch-word span:last-child').allInnerTexts()).map((x) => x.toLowerCase());
    const t = mcs.find((x) => JSON.stringify(x.opts) === JSON.stringify(opts));
    if (!t) { console.log('MC task not found in pool', opts); await p.waitForTimeout(500); continue; }
    const q = await p.locator('.ch-q').innerText();
    const guided = seen < 3;
    // animation without input: tiles/hint text should change on their own in guided mode
    const snap = async () => await p.evaluate(() => (document.querySelector('.hinttext')?.textContent || '') + document.querySelectorAll('.rb-tile').length);
    const s1 = await snap(); await p.waitForTimeout(seen<3?6500:700); const s2 = await snap();
    if (shots < 0) { await p.screenshot({ path: `shots/t_mc_${process.argv[2] || 'land'}_${shots++}.png` }); }
    console.log(t.k, t.tpl || '', t.lang, t.answer, '| q:', q, '| auto-advance:', s1 !== s2);
    const words = (await p.locator('.ch-word span:last-child').allInnerTexts()).map((x) => x.toLowerCase());
    if (seen % 2 === 0) { const wi = words.findIndex((w) => w !== t.answer); await p.locator('.ch-word').nth(wi).click(); await p.waitForTimeout(400); }
    await p.locator('.ch-word', { hasText: new RegExp('^\\s*' + '.*' + t.answer.toUpperCase() + '$') }).first().click();
    await p.waitForSelector('.rv', { timeout: 5000 });
    await p.waitForTimeout(1900);
    if (shots < 0) await p.screenshot({ path: `shots/t_rv_${process.argv[2] || 'land'}_${shots++}.png` });
    const stillRv = await p.locator('.rv').count();
    const t0 = Date.now();
    if (seen % 2 === 1) await p.locator('.rv .rb-next').click(); else { while (await p.locator('.rv').count() && Date.now() - t0 < 6000) await p.waitForTimeout(200); }
    console.log('  ev', JSON.stringify(await p.evaluate(()=>window.__ev)), 'now', await p.evaluate(()=>Math.round(performance.now())));
    console.log('  reveal shown:', stillRv === 1, 'left reveal after', Date.now() - t0, 'ms');
    await p.waitForTimeout(2200); seen++;
  } else if (await p.locator('.opt').count()) {
    const ot = await p.locator('.opt').allInnerTexts(); const t = ALL.find((x) => JSON.stringify(x.opts) === JSON.stringify(ot));
    await p.locator('.opt').nth(t ? t.ans : 0).click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(1600);
  }
}
console.log('seen', seen, 'errors', errs.slice(0, 3));
await b.close();

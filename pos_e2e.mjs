import { chromium } from '/workspace/mark-v2/app/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const p = await (await b.newContext({ viewport: { width: 1180, height: 820 } })).newPage();
const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
await p.goto('http://localhost:8801/'); await p.waitForTimeout(800);
await p.click('text=Поехали!'); await p.waitForTimeout(400);
if (await p.locator('.pick-card').count()) { await p.click('.pick-card >> nth=0'); await p.click('text=Это мой друг'); await p.click('text=Пропустить'); }
await p.click('text=Играть'); await p.waitForTimeout(1000);
let solved = 0, loops = 0, skipped = 0;
while (solved < 7 && loops < 200) {
  loops++; await p.waitForTimeout(500);
  if (await p.locator('.ps-card').count()) {
    const kind = await p.evaluate(() => document.querySelector('.ps-card').innerHTML.length);
    for (let g = 0; g < 12; g++) {
      const ghost = await p.locator('.rb-box.ghost').count();
      if (ghost) break;
      if (await p.locator('.rb-next').count()) await p.locator('.rb-next').click().catch(() => {});
      else await p.locator('[aria-label=Подсказка]').click().catch(() => {});
      await p.waitForTimeout(400);
    }
    const letters = await p.locator('.rb-box').allInnerTexts();
    const word = letters.join('');
    for (const ch of word) await p.locator('.rb-key', { hasText: new RegExp('^' + ch + '$') }).first().click({ timeout: 4000 }).catch(() => console.log('missing key', ch));
    solved++; console.log('pos solved', word); await p.waitForTimeout(3500);
  } else if (await p.locator('[aria-label=Пропустить]:not([disabled])').count()) { await p.locator('[aria-label=Пропустить]').click().catch(() => {}); skipped++; await p.waitForTimeout(700); }
}
console.log('solved', solved, 'skipped', skipped, 'errors', errs.slice(0, 3));
await b.close();

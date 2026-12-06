import { chromium } from '/workspace/mark-v2/app/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const mode = process.argv[2] || 'land';
const vp = mode === 'port' ? { width: 820, height: 1180 } : { width: 1180, height: 820 };
const ctx = await b.newContext({ viewport: vp });
const p = await ctx.newPage();
const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto('http://localhost:8799/'); await p.waitForTimeout(800);
await p.screenshot({ path: `/workspace/mark-v2/shots/${mode}-1start.png` });
await p.click('text=Поехали!'); await p.waitForTimeout(600);
await p.screenshot({ path: `/workspace/mark-v2/shots/${mode}-2pick.png` });
await p.click('.pick-card >> nth=0'); await p.waitForTimeout(300);
await p.click('text=Это мой друг'); await p.waitForTimeout(300);
await p.fill('.name-input', 'Мурка'); await p.click('text=Готово'); await p.waitForTimeout(500);
await p.screenshot({ path: `/workspace/mark-v2/shots/${mode}-3home.png` });
await p.click('text=Играть'); await p.waitForTimeout(1200);
await p.screenshot({ path: `/workspace/mark-v2/shots/${mode}-4play.png` });
// wrong then right
for (let i = 0; i < 4; i++) {
  const t = await p.evaluate(() => 0);
  await p.waitForTimeout(200);
}
console.log('errors', JSON.stringify(errs));
await b.close();

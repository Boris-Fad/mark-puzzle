import { chromium } from '/workspace/mark-v2/app/node_modules/playwright/index.mjs';
const ids = JSON.parse((await import('fs')).readFileSync('/tmp/posids.json','utf8'));
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await (await b.newContext({ viewport: { width: 1180, height: 700 } })).newPage();
const errs=[]; p.on('pageerror', (e) => errs.push(String(e)));
for (const [k, id] of Object.entries(ids)) {
  await p.goto(`http://localhost:8801/?demo=${id}&h=2`); await p.waitForTimeout(900);
  await p.screenshot({ path: `/workspace/mark-v2/shots/pos_${k}.png` });
}
console.log(errs);
await b.close();

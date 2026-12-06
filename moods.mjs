import { chromium } from '/workspace/mark-v2/app/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await (await b.newContext({ viewport: { width: 1200, height: 1200 } })).newPage();
await p.goto('http://localhost:8799/?moods=1'); await p.waitForTimeout(500);
await p.addStyleTag({ content: '*{animation:none!important}' });
await p.screenshot({ path: '/workspace/mark-v2/shots/moods.png', fullPage: true });
await b.close();

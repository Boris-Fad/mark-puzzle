import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { rebusPuzzles } from '../client/src/puzzles/rebus.js';
import { mathPuzzles } from '../client/src/puzzles/math.js';
import { logicPuzzles } from '../client/src/puzzles/logic.js';
import { jigsawPuzzles } from '../client/src/puzzles/jigsaw.js';
import { shortestPath } from '../shared/maze.js';

const base = process.env.BASE || 'http://127.0.0.1:8787';
const out = path.resolve('docs/preview');
fs.mkdirSync(out, { recursive: true });
const bank = new Map([...rebusPuzzles, ...mathPuzzles, ...logicPuzzles, ...jigsawPuzzles].map((puzzle) => [puzzle.id, puzzle]));
const report = { spoken: [], errors: [], notes: [] };

function puzzleOf(id) {
  return bank.get(id);
}

async function shot(page, name) {
  const file = path.join(out, `${name}.png`);
  await page.screenshot({ path: file, fullPage: false });
  report.notes.push(file);
}

async function spoken(page) {
  return page.evaluate(() => window.__spoken || []);
}

async function openGame(page, type) {
  await page.getByTestId(`game-${type}`).tap();
  await page.getByTestId('game').waitFor();
  await page.waitForTimeout(250);
}

async function answerChoice(page, puzzle) {
  const answer = `choice-${puzzle.answer}`;
  const ids = await page.locator('[data-testid^="choice-"]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-testid')));
  const wrong = ids.find((id) => id !== answer);
  if (wrong) {
    await page.getByTestId(wrong).tap();
    await page.waitForTimeout(200);
  }
  await page.getByTestId(answer).tap();
  await page.getByTestId('next').waitFor({ timeout: 8000 });
}

async function solveMaze(page, puzzle) {
  const route = shortestPath(puzzle.grid);
  const board = page.getByTestId('maze');
  const box = await board.boundingBox();
  const cols = puzzle.grid[0].length;
  const rows = puzzle.grid.length;
  const cw = box.width / cols;
  const ch = box.height / rows;
  const point = (cell) => ({ x: box.x + cell.x * cw + cw / 2, y: box.y + cell.y * ch + ch / 2 });
  await page.mouse.move(point(route[0]).x, point(route[0]).y);
  await page.mouse.down();
  for (const cell of route) {
    const p = point(cell);
    await page.mouse.move(p.x, p.y, { steps: 3 });
  }
  await page.mouse.up();
  await page.getByTestId('next').waitFor({ timeout: 8000 });
}

async function solveJigsaw(page, puzzle) {
  if (puzzle.mode === 'jigsaw') {
    for (let r = 0; r < puzzle.rows; r += 1) {
      for (let c = 0; c < puzzle.cols; c += 1) {
        const piece = page.getByTestId(`piece-${r}-${c}`);
        if (await piece.count()) await piece.dragTo(page.getByTestId(`cell-${r}-${c}`));
      }
    }
  }
  const next = page.getByTestId('next');
  if (!(await next.count())) {
    const steps = puzzle.mode === 'tangram' ? puzzle.pieces.length : puzzle.rows * puzzle.cols;
    for (let i = 0; i < steps; i += 1) {
      if (await next.count()) break;
      await page.getByTestId('hint').tap();
      await page.waitForTimeout(150);
    }
  }
  await next.waitFor({ timeout: 8000 });
}

async function finish(page, puzzle) {
  if (puzzle.kind === 'maze') return solveMaze(page, puzzle);
  if (puzzle.mode === 'jigsaw' || puzzle.mode === 'tangram') return solveJigsaw(page, puzzle);
  return answerChoice(page, puzzle);
}

async function play(page, type, file) {
  await openGame(page, type);
  await shot(page, file);
  const id = await page.getAttribute('[data-testid="game"]', 'data-puzzle');
  const puzzle = puzzleOf(id);
  if (!puzzle) throw new Error(`unknown puzzle ${id}`);
  await finish(page, puzzle);
  await page.getByTestId('next').tap();
  await page.getByTestId('home-btn').tap();
  await page.getByTestId('game-rebus').waitFor();
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1024, height: 768 },
  hasTouch: true,
  isMobile: true,
  deviceScaleFactor: 1,
  userAgent: 'Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
});
await context.addInitScript(() => {
  window.__spoken = [];
  const synth = window.speechSynthesis;
  if (!synth) return;
  const original = synth.speak?.bind(synth);
  synth.speak = (utterance) => {
    window.__spoken.push({ text: utterance.text, lang: utterance.lang });
    try { original?.(utterance); } catch { /* headless has no audio device */ }
  };
});
const page = await context.newPage();
page.on('pageerror', (error) => report.errors.push(String(error)));

await page.goto(base, { waitUntil: 'networkidle' });
await shot(page, '00-hello-landscape');
await page.getByTestId('hello').tap();
await page.getByTestId('game-rebus').waitFor();
await shot(page, '01-home-landscape');

await play(page, 'rebus', '02-rebus');
await play(page, 'math', '03-math');
await play(page, 'logic', '04-logic');
await play(page, 'jigsaw', '05-jigsaw');

await page.getByTestId('lang-en').tap();
await page.waitForTimeout(200);
const before = (await spoken(page)).length;
await page.getByTestId('game-math').tap();
await page.locator('.choice, .maze, .jigsaw, .cluster').first().waitFor();
await shot(page, '06-math-english');
const lines = await spoken(page);
const english = lines.slice(before).some((line) => line.lang?.startsWith('en') || /[A-Za-z]{4}/.test(line.text));
report.englishSpoken = english;
report.spokenSample = lines.slice(0, 8);
await page.getByTestId('home-btn').tap();

await page.setViewportSize({ width: 820, height: 1180 });
await page.getByTestId('lang-ru').tap();
await shot(page, '07-home-portrait');
await page.getByTestId('game-logic').tap();
await page.locator('.choice, .maze, .jigsaw, .cluster, .sequence').first().waitFor();
await shot(page, '08-logic-portrait');
await page.getByTestId('home-btn').tap();

await page.getByTestId('parent-link').tap();
await shot(page, '09-pin');
for (const digit of '5924') await page.getByTestId(`pin-${digit}`).tap();
await page.getByTestId('pin-ok').tap();
await page.getByTestId('dashboard').waitFor();
await page.getByTestId('stat-rebus').waitFor();
await shot(page, '10-dashboard');
await page.getByTestId('notes').fill('Mark smiled at the moon rebus.');
await page.getByTestId('save-notes').tap();
await page.getByText('Сохранено').waitFor();

const exportRes = await fetch(`${base}/api/export`, { headers: { Authorization: `Bearer ${process.env.STATS_TOKEN}` } });
const exported = await exportRes.json();
report.exportStatus = exportRes.status;
report.mathAccuracy = exported.summary?.byType?.math?.accuracy;
report.eventCount = exported.events?.length;
report.notesField = exported.settings?.notes;
report.choices = exported.events?.filter((event) => event.kind === 'choice').map((event) => event.gameType);

fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();
if (report.errors.length) process.exit(1);

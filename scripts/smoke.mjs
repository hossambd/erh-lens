// Browser smoke test of the key interactions:  npm run build && npm run smoke
import { preview } from 'vite';
import { chromium } from 'playwright-core';
const server = await preview({ root: process.cwd(), preview: { port: 4330, strictPort: true }, logLevel: 'silent' });
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const ok = (cond, msg) => { if (!cond) process.exitCode = 1; console.log((cond ? 'PASS ' : 'FAIL ') + msg); }

await page.goto(base + '#/compare', { waitUntil: 'networkidle' });
await page.getByRole('link', { name: /Fewer worms per fish when introduced/ }).click();
await page.waitForSelector('[role=dialog]');
ok((await page.locator('[role=dialog] mark').count()) === 1, 'drawer opens with highlighted full-text passage');
ok(page.url().includes('item=pettersen2016.e.abundance'), 'open passage is in the URL');
await page.keyboard.press('ArrowRight');
ok(page.url().includes('item=pettersen2016.e.conclusion'), 'arrow key moves to next passage');
await page.keyboard.press('Escape');
await page.locator('[role=dialog]').waitFor({ state: 'detached', timeout: 3000 }).catch(() => {});
ok((await page.locator('[role=dialog]').count()) === 0, 'Escape closes the drawer');

// hover alignment
await page.getByRole('link', { name: /Correcting richness for sample size/ }).first().hover();
ok((await page.locator('.item.match').count()) >= 2, 'hover lights up aligned statements across studies');

// lens switching
await page.goto(base + '#/lens/Q124288516', { waitUntil: 'networkidle' });
const v1 = await page.locator('.judge .verdict').allInnerTexts();
await page.getByRole('link', { name: /Reduced pressure → success/ }).first().click();
await page.waitForTimeout(300);
const v2 = await page.locator('.judge .verdict').allInnerTexts();
ok(JSON.stringify(v1) !== JSON.stringify(v2), `lens verdicts change: ${v1.join('/')} -> ${v2.join('/')}`);

// page highlight for a scanned page
await page.goto(base + '#/evidence?item=deng2025.e.cfluminea', { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
ok((await page.locator('[role=dialog] .hl').count()) >= 1, 'scanned-page passage shows a highlight computed from OCR');
ok(/OCR/.test(await page.locator('[role=dialog] .method').innerText()), 'drawer says the quote was found in the OCR text');
const imgOk = await page.locator('[role=dialog] img').evaluate((i) => i.complete && i.naturalWidth > 0);
ok(imgOk, 'page image loads');

// evidence stance
await page.goto(base + '#/compare/E', { waitUntil: 'networkidle' });
ok((await page.locator('.item .stance').count()) === 14, 'every evidence finding carries a stance');
ok((await page.locator('.rail .fname').count()) === 1, 'a facet can be opened on its own from the URL');

// expert hierarchy grid
await page.goto(base + '#/sheet', { waitUntil: 'networkidle' });
const allRows = await page.locator('tbody tr').count();
await page.locator('a.cell.here').click();
await page.waitForTimeout(200);
const cellRows = await page.locator('tbody tr').count();
ok(page.url().includes('sheet/HA-I') && cellRows < allRows && cellRows === 9, `clicking a cell filters the freshwater rows: ${allRows} -> ${cellRows}`);

// guided tour
await page.goto(base + '#/overview', { waitUntil: 'networkidle' });
await page.getByRole('button', { name: /Take the 2-minute tour/ }).click();
ok((await page.locator('.tour').count()) === 1, 'tour starts from the overview');
const next = page.locator('.tour').getByRole('button', { name: /Next/ });
await next.click();
ok(page.url().includes('compare/H'), 'tour stop 2 opens the hypothesis row');
await next.click();
await page.waitForSelector('[role=dialog]');
ok(page.url().includes('item=sheath2015.e.retained'), 'tour stop 3 opens a passage on its page');
for (let i = 0; i < 4; i++) await next.click();
ok(page.url().includes('sheet/HA-I'), 'tour ends in the expert hierarchy');
await page.locator('.tour').getByRole('button', { name: /Finish/ }).click();
await page.waitForTimeout(400);
ok((await page.locator('.tour').count()) === 0, 'Finish closes the tour');
await page.goto(base + '#/overview?tour=1', { waitUntil: 'networkidle' });
ok((await page.locator('.tour').count()) === 1, 'a ?tour=1 link starts the tour');
await page.locator('.tour').getByRole('button', { name: /End the tour/ }).click();

// every view renders without errors
for (const v of ['overview', 'compare', 'lens', 'differences', 'evidence', 'sheet', 'about']) {
  await page.goto(base + '#/' + v, { waitUntil: 'networkidle' });
  ok((await page.locator('h1').count()) >= 1, `view ${v} renders`);
}




if (errors.length) process.exitCode = 1;
ok(errors.length === 0, 'no console or page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
await browser.close();
server.httpServer.close();

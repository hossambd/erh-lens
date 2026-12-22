// Browser smoke test of the key interactions:  npm run build && npm run smoke
// Uses a locally installed browser: Edge by default, or BROWSER_CHANNEL=chrome.
import { preview } from 'vite';
import { chromium } from 'playwright-core';
const server = await preview({ root: process.cwd(), preview: { port: 4330, strictPort: true }, logLevel: 'silent' });
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const ok = (cond, msg) => { if (!cond) process.exitCode = 1; console.log((cond ? 'PASS ' : 'FAIL ') + msg); }
// Waits for an element that carries the text. One immediate read can land on a source panel that is still closing.
const shows = async (selector, text) => {
  const found = await page.locator(selector).filter({ hasText: text }).first().waitFor({ timeout: 8000 }).then(() => true, () => false);
  if (!found) console.log('     seen instead: ' + JSON.stringify(await page.locator(selector).allInnerTexts()));
  return found;
};
const sourceClosed = () => page.locator('[role=dialog]').waitFor({ state: 'detached', timeout: 3000 }).catch(() => {});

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

// keyboard: the source takes the focus, keeps it while stepping, and gives it back
const card = page.getByRole('link', { name: /Fewer worms per fish when introduced/ });
await card.focus();
await page.keyboard.press('Enter');
await page.waitForSelector('[role=dialog]');
ok(await page.evaluate(() => document.activeElement?.getAttribute('aria-label') === 'Close source'), 'opening a source moves the focus into it');
await page.getByRole('button', { name: 'Next passage' }).focus();
await page.keyboard.press('Enter');
await page.waitForTimeout(200);
ok(await page.evaluate(() => document.activeElement?.getAttribute('aria-label') === 'Next passage'), 'stepping keeps the focus on the button used');
ok(await page.evaluate(() => document.querySelector('main').closest('[inert]') !== null), 'the page behind an open source is inert');
await page.keyboard.press('Escape');
await page.locator('[role=dialog]').waitFor({ state: 'detached', timeout: 3000 }).catch(() => {});
ok(await page.evaluate(() => document.activeElement?.textContent.includes('Fewer worms per fish')), 'closing gives the focus back to the card');
ok(!page.url().includes('item='), 'closing leaves the view as it was');
await page.goBack();
ok(!page.url().includes('item='), 'after stepping and closing, Back does not reopen the source');

// hover alignment
await page.goto(base + '#/compare', { waitUntil: 'networkidle' });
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
await sourceClosed();
ok((await page.locator('.item .stance').count()) === 15, 'every evidence finding carries a stance');
ok((await page.locator('.rail .fname').count()) === 1, 'a facet can be opened on its own from the URL');

// the statements by place in the paper, and the tables and figures they cite
await page.goto(base + '#/compare/map', { waitUntil: 'networkidle' });
ok((await page.locator('.map .entry').count()) === 65, 'the paper map places all 65 statements');
ok((await page.locator('.map .place').count()) === 5, 'the paper map has five sections');
await page.locator('.map .entry').first().hover();
ok((await page.locator('.map .entry.match').count()) >= 2, 'hovering a statement in the map finds its counterparts');
await page.locator('.map a.float', { hasText: 'Table 1' }).first().click();
const onTablePage = await shows('[role=dialog] .toolbar', 'PDF page 3 of 12');
ok(page.url().includes('float=Table+1'), 'an open table is in the URL');
ok(onTablePage, 'a cited table opens on the page that carries it');
await page.waitForSelector('[role=dialog] .hl');
await page.locator('[role=dialog]').getByRole('link', { name: /Back to the quoted passage/ }).click();
ok(await shows('[role=dialog] .toolbar', 'PDF page 5 of 12'), 'and the quoted passage is one click back');
await page.goto(base + '#/compare?item=pettersen2016.e.abundance&float=Table+4', { waitUntil: 'networkidle' });
ok(await shows('[role=dialog] .caption', 'generalized linear model'), 'a full-text table shows its caption');
ok((await page.locator('[role=dialog] .caption a').getAttribute('href')).endsWith('#Tab4'), 'and links to the table in the open-access full text');
await page.goto(base + '#/compare', { waitUntil: 'networkidle' });
await sourceClosed();
await page.getByPlaceholder(/Filter/).fill('Table 2');
ok((await page.locator('.item').count()) >= 3 && (await page.locator('.item').count()) < 20, 'the filter finds statements by the table they cite');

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
await next.click();
ok(page.url().includes('compare/map'), 'tour stop 4 shows the statements by place in the paper');
while (await next.count()) await next.click();
ok(page.url().includes('sheet/HA-I'), 'tour ends in the expert hierarchy');
await page.locator('.tour').getByRole('button', { name: /Finish/ }).click();
await page.waitForTimeout(400);
ok((await page.locator('.tour').count()) === 0, 'Finish closes the tour');
await page.goto(base + '#/overview?tour=1', { waitUntil: 'networkidle' });
ok((await page.locator('.tour').count()) === 1, 'a ?tour=1 link starts the tour');
await page.locator('.tour').getByRole('button', { name: /End the tour/ }).click();

// robustness: a broken link still shows the app, and the skip link does not change the view
await page.goto(base + '#/differences/sheath2015%2', { waitUntil: 'networkidle' });
ok((await page.locator('h1').count()) >= 1, 'a truncated link still renders');
await page.goto(base + '#/compare?item=constructor', { waitUntil: 'networkidle' });
ok((await page.locator('[role=dialog]').count()) === 0 && (await page.locator('h1').count()) >= 1, 'an unknown passage id opens nothing');
await page.goto(base + '#/sheet/HA-I', { waitUntil: 'networkidle' });
await page.locator('a.skip').focus();
await page.keyboard.press('Enter');
ok(page.url().includes('sheet/HA-I') && (await page.evaluate(() => document.activeElement?.id === 'main')), 'the skip link moves the focus and keeps the view');

// a phone: the three studies stack and nothing scrolls sideways
const phone = await browser.newPage({ viewport: { width: 390, height: 844 } });
phone.on('pageerror', (e) => errors.push(e.message));
for (const v of ['overview', 'compare', 'compare/map', 'lens', 'differences', 'evidence', 'sheet', 'about']) {
  await phone.goto(base + '#/' + v, { waitUntil: 'networkidle' });
  const over = await phone.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok(over <= 1, `phone: ${v} fits the width` + (over > 1 ? ` (${over}px too wide)` : ''));
}
await phone.close();

// every view renders without errors
for (const v of ['overview', 'compare', 'lens', 'differences', 'evidence', 'sheet', 'about']) {
  await page.goto(base + '#/' + v, { waitUntil: 'networkidle' });
  ok((await page.locator('h1').count()) >= 1, `view ${v} renders`);
}




if (errors.length) process.exitCode = 1;
ok(errors.length === 0, 'no console or page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
await browser.close();
server.httpServer.close();

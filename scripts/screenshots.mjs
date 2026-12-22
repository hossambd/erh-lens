// Regenerate the README screenshots from the production build.
// Uses the locally installed Microsoft Edge (or Chrome) through playwright-core,
// so no browser download is needed:  npm run build && npm run screenshots
import { preview } from 'vite';
import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';

const OUT = 'docs/screenshots';
const SHOTS = [
  { name: '01-overview', hash: '#/overview', full: true },
  { name: '02-compare', hash: '#/compare' },
  { name: '03-source-page', hash: '#/compare?item=sheath2015.e.retained' },
  { name: '04-source-fulltext', hash: '#/compare?item=pettersen2016.e.abundance' },
  { name: '05-lens', hash: '#/lens/Q122204692', full: true },
  { name: '06-differences', hash: '#/differences/sheath2015+pettersen2016', full: true },
  { name: '07-evidence', hash: '#/evidence', full: true },
  { name: '08-sheet', hash: '#/sheet', full: true },
  { name: '09-mobile', hash: '#/lens/Q124288505', mobile: true },
  { name: '10-dark', hash: '#/overview', dark: true },
  { name: '11-tour', hash: '#/overview?tour=1', tourStops: 5 },
  { name: '12-evidence-stance', hash: '#/compare/E' },
  { name: '13-source-scanned', hash: '#/compare/E?item=deng2025.e.table2' },
  { name: '14-paper-map', hash: '#/compare/map', full: true },
  { name: '15-table-open', hash: '#/compare/map?item=sheath2015.e.retained&float=Table+1' },
];

const server = await preview({ preview: { port: 4329, strictPort: true }, logLevel: 'silent' });
const base = server.resolvedUrls.local[0];
const channel = process.env.BROWSER_CHANNEL ?? 'msedge';
const browser = await chromium.launch({ channel, headless: true });
await mkdir(OUT, { recursive: true });

for (const s of SHOTS) {
  const ctx = await browser.newContext(
    s.mobile
      ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
      : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5, colorScheme: s.dark ? 'dark' : 'light' },
  );
  const page = await ctx.newPage();
  await page.goto(base + s.hash, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  for (let i = 0; i < (s.tourStops ?? 0); i++) await page.locator('.tour').getByRole('button', { name: /Next/ }).click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/${s.name}.png`, fullPage: Boolean(s.full) });
  console.log('saved', s.name);
  await ctx.close();
}

await browser.close();
server.httpServer.close();

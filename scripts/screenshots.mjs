// Regenerate the README screenshots from the production build.
// Uses the locally installed Microsoft Edge (or Chrome) through playwright-core,
// so no browser download is needed:  npm run build && npm run screenshots
//
// The README shows the screenshots two to a row. Both images of a row have the same size,
// so the rows line up. There are three shapes.
//   screen  one 1440 × 900 screen, for a state that fills the window (the tour, an open source)
//   page    a whole page from header to footer. The two pages of a row are captured at the
//           height of the taller one.
//   phone   one 390 × 844 phone screen
import { preview } from 'vite';
import { chromium } from 'playwright-core';
import { mkdir, readdir, rm } from 'node:fs/promises';

const OUT = 'docs/screenshots';
const SCREEN = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };

const SHOTS = [
  // The image at the top of the README: the whole overview.
  { name: '01-overview', hash: '#/overview', full: true },

  { name: '02-tour', hash: '#/overview?tour=1', tourStops: 5 },
  { name: '03-grid', hash: '#/compare', hover: /ERH as the paper states it/ },

  { name: '04-by-facet', hash: '#/compare/E', row: 'layouts' },
  { name: '05-by-place', hash: '#/compare/map', row: 'layouts' },

  { name: '06-source-pdf', hash: '#/compare?item=sheath2015.e.retained' },
  { name: '07-source-fulltext', hash: '#/compare?item=pettersen2016.e.abundance' },
  { name: '08-source-scanned', hash: '#/compare/E?item=deng2025.e.table2' },
  { name: '09-table', hash: '#/compare/map?item=sheath2015.e.retained&float=Table+1' },

  { name: '10-lens-home-range', hash: '#/lens/Q124288505', row: 'lens' },
  { name: '11-lens-invasion-success', hash: '#/lens/Q122204692', row: 'lens' },

  { name: '12-differences', hash: '#/differences/sheath2015+pettersen2016', row: 'analysis' },
  { name: '13-evidence', hash: '#/evidence', row: 'analysis' },

  { name: '14-expert-sheet', hash: '#/sheet/HA-I', row: 'sheet' },
  { name: '15-dark', hash: '#/overview', row: 'sheet', dark: true },

  { name: '16-phone-overview', hash: '#/overview', phone: true },
  { name: '17-phone-grid', hash: '#/compare', phone: true },
  { name: '18-phone-source', hash: '#/compare?item=sheath2015.e.retained', phone: true },
];

const server = await preview({ preview: { port: 4329, strictPort: true }, logLevel: 'silent' });
const base = server.resolvedUrls.local[0];
const channel = process.env.BROWSER_CHANNEL ?? 'msedge';
const browser = await chromium.launch({ channel, headless: true });
await mkdir(OUT, { recursive: true });
for (const f of await readdir(OUT)) if (f.endsWith('.png')) await rm(`${OUT}/${f}`);

async function open(page, hash) {
  await page.goto(base + hash, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
}

// The height of each row of whole pages: that of its taller page.
const rowHeight = {};
const probe = await browser.newPage({ viewport: SCREEN });
for (const s of SHOTS.filter((s) => s.row)) {
  await probe.goto('about:blank');
  await open(probe, s.hash);
  const height = await probe.evaluate(() => document.documentElement.scrollHeight);
  rowHeight[s.row] = Math.max(rowHeight[s.row] ?? 0, height);
}
await probe.close();

for (const s of SHOTS) {
  const ctx = await browser.newContext(
    s.phone
      ? { viewport: PHONE, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
      : {
          viewport: s.row ? { width: SCREEN.width, height: rowHeight[s.row] } : SCREEN,
          deviceScaleFactor: 1.5,
          colorScheme: s.dark ? 'dark' : 'light',
        },
  );
  const page = await ctx.newPage();
  await open(page, s.hash);
  for (let i = 0; i < (s.tourStops ?? 0); i++) await page.locator('.tour').getByRole('button', { name: /Next/ }).click();
  if (s.hover) await page.getByRole('link', { name: s.hover }).first().hover();
  // A page opened from a link shows the keyboard focus ring. A reader who clicked would not see it.
  await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/${s.name}.png`, fullPage: Boolean(s.full) });
  console.log('saved', s.name);
  await ctx.close();
}

await browser.close();
server.httpServer.close();

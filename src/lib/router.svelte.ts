/**
 * Hash router. Every state worth sharing lives in the URL, for example
 *   #/lens/Q124288505            a definition selected in the lens
 *   #/compare?item=deng2025.e.lost  the H-O-C-E grid with one source open
 *   #/compare/E                  one facet on its own
 *   #/compare/map                the statements arranged by section of each paper
 *   #/compare?item=sheath2015.e.retained&float=Table+1   the table a statement cites
 *   #/sheet/HA-I                 one cell of the expert hierarchy
 *   #/overview?tour=1            start the guided tour
 * so any view, and any cited passage, can be linked to directly.
 */

export const VIEWS = ['overview', 'compare', 'lens', 'differences', 'evidence', 'sheet', 'about'] as const;
export type View = (typeof VIEWS)[number];

export const route = $state({ view: 'overview' as View, param: '', item: '', float: '', tour: false });

/**
 * True when the history entry under an open passage is this same view without it.
 * Closing can then simply go back, and Back never reopens a passage that was closed.
 */
let backCloses = false;

function parse(event?: HashChangeEvent) {
  // Only "#/…" is a route. Any other hash is an in-page anchor and leaves the route alone.
  if (location.hash && !location.hash.startsWith('#/')) return;
  const before = { view: route.view, param: route.param, item: route.item };
  const hash = location.hash.replace(/^#\/?/, '');
  const [path, query = ''] = hash.split('?');
  const [view = '', param = ''] = path.split('/');
  route.view = (VIEWS as readonly string[]).includes(view) ? (view as View) : 'overview';
  try {
    route.param = decodeURIComponent(param);
  } catch {
    route.param = ''; // a truncated link, such as one ending in "%2"
  }
  const q = new URLSearchParams(query);
  route.item = q.get('item') ?? '';
  route.float = q.get('float') ?? '';
  route.tour = q.has('tour');
  if (!route.item) backCloses = false;
  else if (!before.item) backCloses = Boolean(event) && before.view === route.view && before.param === route.param;
}

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', parse);
  parse();
}

/** Link to a view, optionally with a passage open on it, and a table or figure of that passage in view. */
export function href(view: View, param = '', item = '', float = ''): string {
  const path = param ? `${view}/${encodeURIComponent(param)}` : view;
  const query = new URLSearchParams();
  if (item) query.set('item', item);
  if (item && float) query.set('float', float);
  const q = query.toString();
  return `#/${path}${q ? `?${q}` : ''}`;
}

export function go(view: View, param = '') {
  location.hash = href(view, param);
}

/** Link that opens a passage on top of the current view, optionally on a table or figure it cites. */
export function itemHref(id: string, float = ''): string {
  return href(route.view, route.param, id, float);
}

/**
 * Open a cited passage on top of the current view. Stepping from one open passage
 * to the next replaces the history entry, so that Back closes the source at once.
 */
export function openItem(id: string, replace = false) {
  if (replace) location.replace(itemHref(id));
  else location.hash = itemHref(id);
}

export function closeItem() {
  if (backCloses) history.back();
  else location.replace(href(route.view, route.param));
}

/**
 * Click handler for links inside an open source (a cited table, "back to the passage"):
 * follow the link without adding a history entry, so that closing still returns to the page.
 */
export function replaceOnClick(e: MouseEvent) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // a new tab or window is the reader's choice
  e.preventDefault();
  location.replace((e.currentTarget as HTMLAnchorElement).getAttribute('href') ?? '#/');
}

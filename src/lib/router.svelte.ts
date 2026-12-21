/**
 * Hash router. Every state worth sharing lives in the URL, for example
 *   #/lens/Q124288505            a definition selected in the lens
 *   #/compare?item=deng2025.e.lost  the H-O-C-E grid with one source open
 *   #/compare/E                  one facet on its own
 *   #/sheet/HA-I                 one cell of the expert hierarchy
 *   #/overview?tour=1            start the guided tour
 * so any view, and any cited passage, can be linked to directly.
 */

export const VIEWS = ['overview', 'compare', 'lens', 'differences', 'evidence', 'sheet', 'about'] as const;
export type View = (typeof VIEWS)[number];

export const route = $state({ view: 'overview' as View, param: '', item: '', tour: false });

function parse() {
  const hash = location.hash.replace(/^#\/?/, '');
  const [path, query = ''] = hash.split('?');
  const [view = '', param = ''] = path.split('/');
  route.view = (VIEWS as readonly string[]).includes(view) ? (view as View) : 'overview';
  route.param = decodeURIComponent(param);
  const q = new URLSearchParams(query);
  route.item = q.get('item') ?? '';
  route.tour = q.has('tour');
}

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', parse);
  parse();
}

export function href(view: View, param = '', item = ''): string {
  const path = param ? `${view}/${encodeURIComponent(param)}` : view;
  return `#/${path}${item ? `?item=${encodeURIComponent(item)}` : ''}`;
}

export function go(view: View, param = '') {
  location.hash = href(view, param);
}

/** Open a cited passage on top of the current view. */
export function openItem(id: string) {
  location.hash = href(route.view, route.param, id);
}

export function closeItem() {
  location.hash = href(route.view, route.param);
}

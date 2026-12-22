/**
 * Where each statement sits in its paper.
 *
 * The H-O-C-E grid arranges the statements by facet. This module arranges the
 * same statements by place: the section of the paper they come from, in the
 * order a reader meets them, with the tables and figures they cite.
 */
import { floats, fulltext } from './data';
import { normalize } from './textmatch';
import type { Item, PaperFloat, Study } from './types';

/** The five places a statement can sit in a paper, in reading order. */
export const PLACES = [
  { key: 'abstract', name: 'Abstract', match: /^abstract/i },
  { key: 'introduction', name: 'Introduction', match: /^(introduction|background)/i },
  { key: 'methods', name: 'Methods', match: /^(methods|material and methods)/i },
  { key: 'results', name: 'Results', match: /^results/i },
  { key: 'discussion', name: 'Discussion', match: /^(discussion|conclusions?)/i },
] as const;
export type PlaceKey = (typeof PLACES)[number]['key'];

/** The place of a statement, from the section heading recorded with its quote. */
export function placeOf(item: Item): PlaceKey | undefined {
  return PLACES.find((p) => p.match.test(item.anchor.section))?.key;
}

/** Canonical name of a cited table or figure: "Fig. 1a" and "Figure 1" both name "Fig. 1". */
export function floatKey(ref: string): string | undefined {
  const m = /^(Table|Fig\.?|Figure)\s*(\d+)/.exec(ref);
  return m ? `${m[1] === 'Table' ? 'Table' : 'Fig.'} ${m[2]}` : undefined;
}

/** The tables and figures a statement cites, as written in its anchor. */
export function floatRefs(item: Item): string[] {
  return [item.anchor.table, item.anchor.figure].filter((r): r is string => Boolean(r));
}

/** Does a statement match a filter? The filter reads its wording, its quote and its location ("Table 2", "Discussion"). */
export function matches(item: Item, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  const a = item.anchor;
  return normalize(`${item.label} ${item.summary} ${item.quote} ${item.aspect} ${a.section} ${a.table ?? ''} ${a.figure ?? ''}`).includes(normalizedQuery);
}

export function floatOf(study: Study, ref: string): PaperFloat | undefined {
  const key = floatKey(ref);
  return key ? floats[study.id][key] : undefined;
}

/** Link to a table or figure in the open-access full text, when the copy is HTML. */
export function floatUrl(study: Study, float: PaperFloat): string | undefined {
  return study.openCopy.html && float.id ? `${study.openCopy.html}#${float.id}` : undefined;
}

/** A sortable position: page, column and height on the page, or the paragraph's rank in the full text. */
function position(study: Study, item: Item): number {
  const a = item.anchor;
  if (a.pdfPage) {
    // Body text is set in two columns. A quote sits in the right-hand one when all its lines start there:
    // a line that starts mid-way through a full-width abstract is followed by one that starts at the left.
    const boxes = a.boxes ?? [];
    const column = boxes.length && Math.min(...boxes.map((b) => b.x0)) >= 0.5 ? 1 : 0;
    return a.pdfPage * 100 + column * 10 + (boxes[0]?.y0 ?? 0);
  }
  const paragraphs = fulltext[study.id]?.sections.flatMap((s) => s.paragraphs.map((p) => p.id)) ?? [];
  return paragraphs.indexOf(a.para ?? '');
}

/** A study's statements in the order a reader meets them. */
export function readingOrder(study: Study): Item[] {
  return [...study.items].sort((a, b) => position(study, a) - position(study, b));
}

/** Each table and figure a study's statements cite, with those statements. Tables come first, then figures. */
export function citedFloats(study: Study): { key: string; items: Item[] }[] {
  const cited = new Map<string, Item[]>();
  for (const item of readingOrder(study)) {
    for (const ref of floatRefs(item)) {
      const key = floatKey(ref);
      if (key) cited.set(key, [...(cited.get(key) ?? []), item]);
    }
  }
  const rank = (key: string) => (key.startsWith('Table') ? 0 : 100) + Number(key.replace(/\D/g, ''));
  return [...cited].map(([key, items]) => ({ key, items })).sort((a, b) => rank(a.key) - rank(b.key));
}

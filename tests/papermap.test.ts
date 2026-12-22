import { describe, expect, it } from 'vitest';
import { floats, studies } from '../src/lib/data';
import { PLACES, citedFloats, floatKey, floatOf, floatRefs, floatUrl, matches, placeOf, readingOrder } from '../src/lib/papermap';
import { normalize } from '../src/lib/textmatch';

describe('where each statement sits in its paper', () => {
  it('places every statement in one of the five sections', () => {
    const keys = PLACES.map((p) => p.key);
    for (const s of studies) for (const i of s.items) expect(keys, `${i.id}: ${i.anchor.section}`).toContain(placeOf(i));
  });

  it('keeps every statement when sorting into reading order, and never goes back a page', () => {
    for (const s of studies) {
      const ordered = readingOrder(s);
      expect(ordered.map((i) => i.id).sort()).toEqual(s.items.map((i) => i.id).sort());
      const pages = ordered.map((i) => i.anchor.pdfPage ?? 0);
      expect(pages, s.id).toEqual([...pages].sort((a, b) => a - b));
    }
  });

  it('reads the sections of a paper in order: no abstract statement after a discussion one', () => {
    const rank = (key: string | undefined) => PLACES.findIndex((p) => p.key === key);
    for (const s of studies.filter((x) => x.openCopy.kind === 'fulltext')) {
      const ranks = readingOrder(s).map((i) => rank(placeOf(i)));
      expect(ranks, s.id).toEqual([...ranks].sort((a, b) => a - b));
    }
  });
});

describe('tables and figures', () => {
  it('names a table or figure the same way however it is cited', () => {
    expect(floatKey('Fig. 1a')).toBe('Fig. 1');
    expect(floatKey('Figure 2')).toBe('Fig. 2');
    expect(floatKey('Table 3')).toBe('Table 3');
    expect(floatKey('Results')).toBeUndefined();
  });

  it('resolves every table and figure a statement cites', () => {
    let refs = 0;
    for (const s of studies) {
      for (const i of s.items) {
        for (const ref of floatRefs(i)) {
          refs++;
          const f = floatOf(s, ref);
          expect(f, `${i.id} cites ${ref}`).toBeDefined();
          if (s.openCopy.kind === 'pdf') {
            expect(f!.pdfPage, ref).toBeGreaterThan(0);
            expect(f!.pdfPage, ref).toBeLessThanOrEqual(s.openCopy.pageCount!);
            for (const b of f!.boxes ?? []) expect(b.x0 >= 0 && b.y0 >= 0 && b.x1 <= 1 && b.y1 <= 1 && b.x0 < b.x1 && b.y0 < b.y1, ref).toBe(true);
          } else {
            expect(f!.caption?.length ?? 0, ref).toBeGreaterThan(20);
            expect(floatUrl(s, f!), ref).toMatch(/^https:\/\/.+#(Tab|Fig)\d+$/);
          }
        }
      }
    }
    expect(refs).toBeGreaterThan(15);
  });

  it('located five tables and figures in each paper', () => {
    for (const s of studies) expect(Object.keys(floats[s.id]), s.id).toHaveLength(5);
  });

  it('lists cited tables before figures, each with the statements that cite it', () => {
    for (const s of studies) {
      const cited = citedFloats(s);
      const keys = cited.map((c) => c.key);
      expect(keys).toEqual([...keys.filter((k) => k.startsWith('Table')), ...keys.filter((k) => k.startsWith('Fig.'))]);
      expect(cited.reduce((n, c) => n + c.items.length, 0)).toBe(s.items.reduce((n, i) => n + floatRefs(i).length, 0));
    }
  });

  it('lets the filter find statements by the table they cite', () => {
    const q = normalize('Table 2');
    const hits = studies.flatMap((s) => s.items).filter((i) => matches(i, q));
    expect(hits.length).toBeGreaterThan(0);
    for (const i of hits) expect(normalize(`${i.anchor.table} ${i.quote} ${i.summary} ${i.label}`)).toContain(q);
  });
});

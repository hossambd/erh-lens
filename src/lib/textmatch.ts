/**
 * Find a quote inside a paragraph despite differences in whitespace, hyphens,
 * quotation marks and ligatures. Both strings are reduced to lowercase letters
 * and digits; an index map leads back to the original characters so the match
 * can be highlighted in the original text. Mirrors pipeline/common.py:norm.
 */
export function normalizeWithMap(text: string): { norm: string; map: number[] } {
  let norm = '';
  const map: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const n = text[i].normalize('NFKC').toLowerCase().replace(/[^a-z0-9]/g, '');
    for (const ch of n) {
      norm += ch;
      map.push(i);
    }
  }
  return { norm, map };
}

export function normalize(text: string): string {
  return normalizeWithMap(text).norm;
}

/** Character range [start, end) of the quote inside the text, or null. */
export function findQuote(text: string, quote: string): [number, number] | null {
  const t = normalizeWithMap(text);
  const q = normalize(quote);
  if (!q) return null;
  const at = t.norm.indexOf(q);
  if (at < 0) return null;
  return [t.map[at], t.map[at + q.length - 1] + 1];
}

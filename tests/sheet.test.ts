import { describe, expect, it } from 'vitest';
import { hik } from '../src/lib/data';

const total = (cells: Record<string, Record<string, Record<string, number>>>) =>
  Object.values(cells).flatMap((row) => Object.values(row)).flatMap((c) => Object.values(c)).reduce((a, b) => a + b, 0);

describe('expert sheet hierarchy grid', () => {
  it('accounts for every coded test exactly once', () => {
    expect(total(hik.summary.byCell)).toBe(hik.summary.rows);
    expect(total(hik.summary.byCellFreshwater)).toBe(hik.freshwater.length);
  });

  it('agrees with the per-indicator and per-comparison totals', () => {
    for (const [c, row] of Object.entries(hik.summary.byCell)) {
      const n = Object.values(row).flatMap((x) => Object.values(x)).reduce((a, b) => a + b, 0);
      expect(n, c).toBe(Object.values(hik.summary.byComparison[c]).reduce((a, b) => a + b, 0));
    }
  });

  it('places Sheath 2015 and Pettersen 2016 in the home-vs-away infestation cell', () => {
    const ours = hik.freshwater.filter((r) => /^(Sheath|Pettersen)/.test(r.authors));
    expect(ours).toHaveLength(2);
    for (const r of ours) expect([r.comparison, r.indicator]).toEqual(['HA', 'I']);
  });
});

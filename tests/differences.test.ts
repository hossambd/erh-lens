import { describe, expect, it } from 'vitest';
import { studies, studyById } from '../src/lib/data';
import { compareStudies, overlapOf, pairSummaries } from '../src/lib/differences';
import { findQuote, normalize } from '../src/lib/textmatch';

describe('overlap of code sets', () => {
  it('distinguishes same, overlapping and different', () => {
    expect(overlapOf(['HA'], ['HA'])).toBe('same');
    expect(overlapOf(['HA', 'AN'], ['HA'])).toBe('overlap');
    expect(overlapOf(['fish'], ['bivalve'])).toBe('different');
  });
});

describe('study comparison', () => {
  it('finds the meaning difference in which enemies count between Sheath and Deng', () => {
    const d = compareStudies(studyById.sheath2015, studyById.deng2025).find((x) => x.dimension.key === 'enemySet')!;
    expect(d.dimension.kind).toBe('meaning');
    expect(d.overlap).toBe('overlap');
  });

  it('treats the two fish studies as the same taxon but a different introduction distance', () => {
    const diffs = compareStudies(studyById.sheath2015, studyById.pettersen2016);
    expect(diffs.find((x) => x.dimension.key === 'taxon')!.overlap).toBe('same');
    expect(diffs.find((x) => x.dimension.key === 'introduction')!.overlap).toBe('different');
  });

  it('every pair differs in meaning, not only in measurement', () => {
    const pairs = pairSummaries(studies);
    expect(pairs).toHaveLength(3);
    for (const p of pairs) expect(p.counts.meaning).toBeGreaterThan(0);
  });
});

describe('quote matching', () => {
  it('ignores hyphenation, quotes and ligatures', () => {
    expect(normalize('The ‘Enemy Release Hypothesis’ pre-\ndicts ﬁsh')).toBe('theenemyreleasehypothesispredictsfish');
  });

  it('returns the character range of the quote in the original text', () => {
    const text = 'Results: the prevalence did not differ between groups (P = 0.119).';
    const r = findQuote(text, 'The prevalence did not differ');
    expect(r).not.toBeNull();
    expect(text.slice(r![0], r![1])).toBe('the prevalence did not differ');
  });
});

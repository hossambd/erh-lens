import { describe, expect, it } from 'vitest';
import { hypothesis, studyById } from '../src/lib/data';
import { judge } from '../src/lib/lens';

const lens = (qid: string) => hypothesis.lens.find((v) => v.qid === qid)!;
const verdict = (study: keyof typeof studyById, qid: string) => judge(studyById[study], lens(qid)).enemy;

describe('definition lens', () => {
  it('only applies variants that exist in Heger et al. 2024', () => {
    const known = new Set(hypothesis.variants.map((v) => v.qid));
    for (const v of hypothesis.lens) expect(known.has(v.qid), v.qid).toBe(true);
  });

  it('home-vs-away richness (Q124288505): Deng supported, Pettersen not, Sheath mixed', () => {
    expect(verdict('deng2025', 'Q124288505')).toBe('supported');
    expect(verdict('pettersen2016', 'Q124288505')).toBe('not-supported');
    expect(verdict('sheath2015', 'Q124288505')).toBe('mixed');
  });

  it('invader-vs-natives (Q118696022) is only tested by Sheath', () => {
    expect(verdict('sheath2015', 'Q118696022')).toBe('not-supported');
    expect(verdict('pettersen2016', 'Q118696022')).toBe('not-tested');
    expect(verdict('deng2025', 'Q118696022')).toBe('not-tested');
  });

  it('the 2024 "reduced pressure" definition counts Pettersen’s lower abundance', () => {
    const j = judge(studyById.pettersen2016, lens('Q122204692'));
    expect(j.enemy).toBe('mixed');
    expect(j.matched.find((m) => m.result.measure === 'abundance')?.release).toBe(true);
  });

  it('the 2012 "absence" definition is met only by parasite-free European C. fluminea', () => {
    expect(verdict('sheath2015', 'Q124288516')).toBe('not-supported');
    expect(verdict('pettersen2016', 'Q124288516')).toBe('not-supported');
    const j = judge(studyById.deng2025, lens('Q124288516'));
    expect(j.enemy).toBe('mixed');
    expect(j.matched.filter((m) => m.release).map((m) => m.result.host)).toEqual(['C. fluminea']);
  });

  it('specialist enemies (Q124288498): Sheath is mixed, since specialists of the native range were lost but specialists of any origin did not differ', () => {
    const j = judge(studyById.sheath2015, lens('Q124288498'));
    expect(j.enemy).toBe('mixed');
    expect(j.matched.map((m) => [m.result.id, m.release])).toEqual([
      ['sheath2015.r.specialistNative', true],
      ['sheath2015.r.specialist', false],
    ]);
  });

  it('causal variants flag the untested outcome', () => {
    for (const s of Object.values(studyById)) {
      expect(judge(s, lens('Q122204692')).outcomeUntested).toBe(true);
      expect(judge(s, lens('Q124288505')).outcomeUntested).toBe(false);
    }
  });

  it('every result is either counted or set aside with a reason', () => {
    for (const s of Object.values(studyById)) {
      for (const v of hypothesis.lens) {
        const j = judge(s, v);
        expect(j.matched.length + j.excluded.length).toBe(s.results.length);
        for (const x of j.excluded) expect(x.reason.length).toBeGreaterThan(10);
      }
    }
  });
});

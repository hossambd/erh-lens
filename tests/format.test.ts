import { describe, expect, it } from 'vitest';
import { studyById } from '../src/lib/data';
import { citation, locationParts, printedPage, shortAuthors } from '../src/lib/format';

describe('author lists of the expert sheet', () => {
  it('shortens both styles the sheet uses', () => {
    expect(shortAuthors('Kvach, Y. and Stepien, C. A.')).toBe('Kvach & Stepien');
    expect(shortAuthors('Genner MJ, Michel E and Todd JA')).toBe('Genner et al.');
    expect(shortAuthors('Slothouber Galbreath JGM, Smith JE, Becnel JJ, Butlin RK and Dunn AM')).toBe('Slothouber Galbreath et al.');
    expect(shortAuthors('Roche, D. G., Leung, B., Mendoza Franco, E. F. and Torchin, M. E.')).toBe('Roche et al.');
    expect(shortAuthors('Sheath, D. J., Williams, C. F., Reading, A. J. and Britton, J. R.')).toBe('Sheath et al.');
  });
});

describe('references', () => {
  it('cites a study by first author, year, title, journal and DOI', () => {
    const c = citation(studyById.sheath2015);
    expect(c).toMatch(/^Sheath et al\. \(2015\)\. Parasites of non-native freshwater fishes/);
    expect(c).toContain('Biological Invasions 17: 2235–2246');
    expect(c).toMatch(/https:\/\/doi\.org\/10\.1007\/s10530-015-0857-8$/);
  });

  it('gives the page number printed on the article', () => {
    expect(printedPage(studyById.sheath2015, 5)).toBe('p. 2239');
    expect(printedPage(studyById.deng2025, 7)).toBe('p. 6 of 13');
    expect(printedPage(studyById.pettersen2016, undefined)).toBeNull();
  });

  it('names section, page, table and figure of a statement', () => {
    const item = studyById.sheath2015.items.find((i) => i.id === 'sheath2015.e.retained')!;
    expect(locationParts(studyById.sheath2015, item.anchor)).toEqual(['Results', 'p. 2239', 'Table 1', 'Fig. 1a']);
  });
});

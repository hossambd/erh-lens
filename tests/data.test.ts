import { describe, expect, it } from 'vitest';
import Ajv from 'ajv';
import schema from '../data/schema/study.schema.json';
import sheath from '../data/studies/sheath2015.json';
import pettersen from '../data/studies/pettersen2016.json';
import deng from '../data/studies/deng2025.json';
import dimensions from '../data/dimensions.json';
import { studies, itemById } from '../src/lib/data';

const raw = [sheath, pettersen, deng];

describe('study files', () => {
  const validate = new Ajv({ allErrors: true }).compile(schema);

  it.each(raw.map((s) => [s.id, s]))('%s matches the JSON Schema', (_, study) => {
    const ok = validate(study);
    expect(validate.errors ?? []).toEqual([]);
    expect(ok).toBe(true);
  });

  it('covers all four facets for every study', () => {
    for (const s of studies) {
      expect(new Set(s.items.map((i) => i.facet))).toEqual(new Set(['H', 'O', 'C', 'E']));
    }
  });

  it('has unique item ids', () => {
    const ids = studies.flatMap((s) => s.items.map((i) => i.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('links every profile value and result to existing items', () => {
    for (const s of studies) {
      for (const v of Object.values(s.profile)) for (const id of v.items) expect(itemById[id], id).toBeDefined();
      for (const r of s.results) for (const id of r.evidence) expect(itemById[id], id).toBeDefined();
    }
  });

  it('profiles every study on every dimension', () => {
    for (const s of studies) for (const d of dimensions) expect(s.profile[d.key], `${s.id}.${d.key}`).toBeDefined();
  });

  it('anchors every quote to a page box or a full-text paragraph', () => {
    for (const s of studies) {
      for (const i of s.items) {
        const placed = (i.anchor.pdfPage && (i.anchor.boxes?.length ?? 0) > 0) || Boolean(i.anchor.para);
        expect(placed, i.id).toBe(true);
      }
    }
  });
});

describe('evidence stance', () => {
  it('marks every evidence statement except the verdicts as supporting, contradicting or neutral', () => {
    for (const s of studies) {
      for (const i of s.items.filter((x) => x.facet === 'E')) {
        if (i.aspect === 'verdict') expect(i.stance, i.id).toBeUndefined();
        else expect(['supports', 'contradicts', 'neutral'], i.id).toContain(i.stance);
      }
      for (const i of s.items.filter((x) => x.facet !== 'E')) expect(i.stance, i.id).toBeUndefined();
    }
  });

  it('agrees with the direction of the normalized results', () => {
    for (const s of studies) {
      for (const r of s.results) {
        const release = r.direction === 'lower' || r.direction === 'absent';
        for (const id of r.evidence) {
          const stance = itemById[id].stance;
          if (stance !== 'neutral') expect(stance, `${r.id} -> ${id}`).toBe(release ? 'supports' : 'contradicts');
        }
      }
    }
  });

  it('explains every neutral stance', () => {
    for (const s of studies) for (const i of s.items) if (i.stance === 'neutral') expect(i.stanceNote, i.id).toBeTruthy();
  });
});

describe('provenance of the scanned source', () => {
  it('locates every Deng quote in the OCR text, on the curated page', () => {
    for (const i of studies.find((s) => s.id === 'deng2025')!.items) {
      expect(i.anchor.method, i.id).toBe('ocr-search');
      expect(i.anchor.score ?? 0, i.id).toBeGreaterThanOrEqual(0.94);
      expect(i.anchor.boxes?.length ?? 0, i.id).toBeGreaterThan(0);
    }
  });

  it('keeps every highlight box inside its page', () => {
    for (const s of studies) {
      for (const i of s.items) {
        for (const b of i.anchor.boxes ?? []) {
          expect(b.x0 >= -0.01 && b.y0 >= -0.01 && b.x1 <= 1.01 && b.y1 <= 1.01 && b.x0 < b.x1 && b.y0 < b.y1, i.id).toBe(true);
        }
      }
    }
  });
});

/** Transcribed table values must reproduce the totals each paper states in its text. */
describe('transcribed tables agree with the papers', () => {
  it('Sheath Table 1: 8.5% of native-range parasite species retained', () => {
    const rows = sheath.evidenceData.rows;
    const retained = rows.reduce((n, r) => n + r.retained, 0);
    const native = rows.reduce((n, r) => n + r.nativeRange, 0);
    expect(Math.round((retained / native) * 1000) / 10).toBe(8.5);
  });

  it('Pettersen Table 1: 1278 fish, 253 infected, 3 native and 12 introduced uninfected populations', () => {
    const rows = pettersen.evidenceData.rows;
    expect(rows.reduce((n, r) => n + r.n, 0)).toBe(1278);
    expect(rows.reduce((n, r) => n + r.infected, 0)).toBe(253);
    expect(rows.filter((r) => r.group === 'native').length).toBe(14);
    expect(rows.filter((r) => r.group === 'introduced').length).toBe(29);
    expect(rows.filter((r) => r.group === 'native' && r.infected === 0).length).toBe(3);
    expect(rows.filter((r) => r.group === 'introduced' && r.infected === 0).length).toBe(12);
  });

  it('Deng Table 2: summed prevalence 3.0× higher in the native range; 81 and 210 mussels', () => {
    const rows = deng.evidenceData.rows;
    const mean = (g: string) => {
      const r = rows.filter((x) => x.group === g);
      return r.reduce((s, x) => s + x.prevalenceSum, 0) / r.length;
    };
    expect((mean('native') / mean('introduced')).toFixed(1)).toBe('3.0');
    expect(rows.filter((r) => r.group === 'native').reduce((n, r) => n + r.n, 0)).toBe(81);
    expect(rows.filter((r) => r.group === 'introduced').reduce((n, r) => n + r.n, 0)).toBe(210);
  });
});

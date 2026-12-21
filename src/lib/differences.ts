/**
 * Classifying differences between studies.
 *
 * Every study has a profile: for each dimension (what counts as an enemy, the
 * metric, the region, ...) a set of codes plus the passages that back them.
 * Two studies differ on a dimension when their code sets differ. The kind of
 * difference comes from the dimension itself:
 *
 *   meaning      the claim being tested changes (what "enemy" or "release" means,
 *                causal vs comparative, which comparison)
 *   measurement  the claim is the same but the instrument differs
 *                (metric, baseline, sample-size correction, covariates, level)
 *   context      only the study system differs (taxon, region, introduction
 *                distance, parasite life cycles, habitat)
 */
import { dimensions } from './data';
import type { Dimension, Study } from './types';

export type Overlap = 'same' | 'overlap' | 'different';

export interface Difference {
  dimension: Dimension;
  a: { study: Study; text: string; items: string[] };
  b: { study: Study; text: string; items: string[] };
  overlap: Overlap;
}

export function overlapOf(a: string[], b: string[]): Overlap {
  const A = new Set(a);
  const B = new Set(b);
  const shared = [...A].filter((x) => B.has(x)).length;
  if (shared === A.size && shared === B.size) return 'same';
  return shared > 0 ? 'overlap' : 'different';
}

/** All dimensions on which two studies are compared, with their overlap. */
export function compareStudies(a: Study, b: Study): Difference[] {
  return dimensions
    .filter((d) => a.profile[d.key] && b.profile[d.key])
    .map((d) => ({
      dimension: d,
      a: { study: a, ...a.profile[d.key] },
      b: { study: b, ...b.profile[d.key] },
      overlap: overlapOf(a.profile[d.key].code, b.profile[d.key].code),
    }));
}

export interface PairSummary {
  a: Study;
  b: Study;
  counts: Record<Dimension['kind'], number>;
  differences: Difference[];
}

/** Every unordered pair of studies, with the number of non-identical dimensions per kind. */
export function pairSummaries(studies: Study[]): PairSummary[] {
  const out: PairSummary[] = [];
  for (let i = 0; i < studies.length; i++) {
    for (let j = i + 1; j < studies.length; j++) {
      const differences = compareStudies(studies[i], studies[j]);
      const counts = { meaning: 0, measurement: 0, context: 0 };
      for (const d of differences) if (d.overlap !== 'same') counts[d.dimension.kind]++;
      out.push({ a: studies[i], b: studies[j], counts, differences });
    }
  }
  return out;
}

export const KIND_LABEL = {
  meaning: 'Meaning',
  measurement: 'Measurement',
  context: 'Context',
} as const;

export const KIND_EXPLAINER = {
  meaning: 'A different claim is being tested under the same name.',
  measurement: 'The claim is the same; the instrument used to test it differs.',
  context: 'Only the study system differs; this changes how strong an effect to expect.',
} as const;

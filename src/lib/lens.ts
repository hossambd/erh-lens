/**
 * The Definition lens.
 *
 * Each formal variant of the enemy release hypothesis (Heger et al. 2024) is
 * turned into a rule that says which study results count as a test of it:
 * which comparison (home vs away, invader vs natives), which measure (richness,
 * prevalence, abundance) and which enemies. The same normalized results are
 * then re-judged under every variant, so a reader can see that a verdict
 * depends on the definition as much as on the data.
 */
import type { LensVariant, Result, Study, Verdict } from './types';

export interface LensJudgement {
  /** Verdict on the enemy side of the claim: were enemies released? */
  enemy: Verdict;
  /** The causal outcome the variant requires (performance, invasion success), if any. */
  outcome: string | null;
  /** True when the variant needs an outcome the study never measured. */
  outcomeUntested: boolean;
  matched: { result: Result; release: boolean }[];
  excluded: { result: Result; reason: string }[];
  explanation: string;
}

const MEASURE_LABEL = { richness: 'enemy species', prevalence: 'infection prevalence', abundance: 'enemies per host' };
const COMPARISON_LABEL = { HA: 'home vs away range', AN: 'invader vs native species' };

function exclusionReason(r: Result, v: LensVariant): string | null {
  const rule = v.rule;
  if (!rule.comparisons.includes(r.comparison)) return `compares ${COMPARISON_LABEL[r.comparison]}, which this definition does not address`;
  if (!rule.measures.includes(r.measure)) return `measures ${MEASURE_LABEL[r.measure]}, which this definition does not count`;
  if (rule.enemySets && !rule.enemySets.includes(r.enemySet)) return `concerns ${r.enemySet} enemies, but this definition is about ${rule.enemySets.join(' or ')} enemies`;
  return null;
}

/** Does this result show release under the variant? "Absence" definitions need enemies to be gone, not just fewer. */
function isRelease(r: Result, v: LensVariant): boolean {
  if (v.rule.requireAbsent) return r.direction === 'absent';
  return r.direction === 'lower' || r.direction === 'absent';
}

export function judge(study: Study, v: LensVariant): LensJudgement {
  const matched: LensJudgement['matched'] = [];
  const excluded: LensJudgement['excluded'] = [];
  for (const result of study.results) {
    const reason = exclusionReason(result, v);
    if (reason) excluded.push({ result, reason });
    else matched.push({ result, release: isRelease(result, v) });
  }

  let enemy: Verdict;
  if (matched.length === 0) enemy = 'not-tested';
  else if (matched.every((m) => m.release)) enemy = 'supported';
  else if (matched.some((m) => m.release)) enemy = 'mixed';
  else enemy = 'not-supported';

  const outcome = v.rule.outcome;
  const outcomeUntested = outcome !== null; // none of the three studies measures performance or invasion success

  return { enemy, outcome, outcomeUntested, matched, excluded, explanation: explain(enemy, matched, v) };
}

function explain(enemy: Verdict, matched: LensJudgement['matched'], v: LensVariant): string {
  const n = matched.length;
  const k = matched.filter((m) => m.release).length;
  const what = v.rule.requireAbsent ? 'shows enemies absent' : 'shows fewer enemies';
  switch (enemy) {
    case 'not-tested':
      return 'No result in this study addresses this definition.';
    case 'supported':
      return n === 1 ? `The one relevant result ${what}.` : `All ${n} relevant results ${what.replace('shows', 'show')}.`;
    case 'not-supported':
      return v.rule.requireAbsent
        ? `Enemies are reduced or unchanged, but never absent, in ${n === 1 ? 'the relevant result' : `all ${n} relevant results`}.`
        : n === 1
          ? `The one relevant result does not ${what.replace('shows', 'show')}.`
          : `None of the ${n} relevant results ${what.replace('shows', 'show')}.`;
    case 'mixed':
      return `${k} of ${n} relevant results ${k === 1 ? what : what.replace('shows', 'show')}, so the verdict depends on which result you privilege.`;
    default:
      return '';
  }
}

export const VERDICT_LABEL: Record<Verdict, string> = {
  supported: 'Supported',
  partial: 'Partial',
  mixed: 'Mixed',
  'not-supported': 'Not supported',
  'not-tested': 'Not tested',
};

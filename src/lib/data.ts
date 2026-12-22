import sheath from '../../data/studies/sheath2015.json';
import pettersen from '../../data/studies/pettersen2016.json';
import deng from '../../data/studies/deng2025.json';
import anchorsSheath from '../../data/anchors/sheath2015.json';
import anchorsPettersen from '../../data/anchors/pettersen2016.json';
import anchorsDeng from '../../data/anchors/deng2025.json';
import floatsSheath from '../../data/floats/sheath2015.json';
import floatsPettersen from '../../data/floats/pettersen2016.json';
import floatsDeng from '../../data/floats/deng2025.json';
import hypothesisJson from '../../data/hypothesis.json';
import dimensionsJson from '../../data/dimensions.json';
import pettersenText from '../../data/fulltext/pettersen2016.json';
import hikSummary from '../../data/hik/summary.json';
import hikFreshwater from '../../data/hik/freshwater.json';
import type { Anchor, Dimension, FormalVariant, FulltextSection, Item, LensVariant, PaperFloat, Study, StudyId } from './types';

const anchorFiles = {
  sheath2015: anchorsSheath,
  pettersen2016: anchorsPettersen,
  deng2025: anchorsDeng,
} as unknown as Record<string, Record<string, Partial<Anchor>>>;

/** Merge pipeline-computed anchors (page boxes, paragraph ids) into the curated items. */
function withAnchors(raw: unknown): Study {
  const study = structuredClone(raw) as Study;
  const anchors = anchorFiles[study.id] ?? {};
  for (const item of study.items) item.anchor = { ...item.anchor, ...anchors[item.id] };
  return study;
}

/** Studies in display order: the two expert-coded HAI studies first, then the new one. */
export const studies: Study[] = [sheath, pettersen, deng].map(withAnchors);
export const studyById = Object.fromEntries(studies.map((s) => [s.id, s])) as Record<StudyId, Study>;

export const itemById: Record<string, Item & { study: Study }> = Object.fromEntries(
  studies.flatMap((s) => s.items.map((i) => [i.id, { ...i, study: s }])),
);

/** A statement by id, or undefined. Ids arrive from the URL, so an inherited key such as "constructor" must not match. */
export function findItem(id: string): (Item & { study: Study }) | undefined {
  return Object.hasOwn(itemById, id) ? itemById[id] : undefined;
}

/** Tables and figures of each paper, keyed by their canonical name ("Table 2", "Fig. 1"). */
export const floats = {
  sheath2015: floatsSheath,
  pettersen2016: floatsPettersen,
  deng2025: floatsDeng,
} as unknown as Record<StudyId, Record<string, PaperFloat>>;

export interface Hypothesis {
  id: string;
  name: string;
  networkDefinition: { text: string; source: string; url: string };
  revisedDefinition: { text: string; source: string; url: string; why: string };
  definitions: { year: number; text: string; source: string }[];
  definitionsSource: { label: string; url: string };
  variants: FormalVariant[];
  variantsSource: { label: string; url: string };
  lens: LensVariant[];
  defaultLens: string;
  chain: { id: string; label: string; detail: string[] }[];
  codeGrammar: Record<string, Record<string, string>>;
}
export const hypothesis = hypothesisJson as unknown as Hypothesis;
export const variantByQid = Object.fromEntries(hypothesis.variants.map((v) => [v.qid, v])) as Record<string, FormalVariant>;
export const dimensions = dimensionsJson as Dimension[];

export const fulltext: Record<string, { sections: FulltextSection[] }> = { pettersen2016: pettersenText };

export interface HikRow {
  authors: string;
  year: string;
  title: string;
  journal: string;
  code: string;
  comparison: string;
  indicator: string;
  verdict: string;
  compared: string;
  enemies: string;
  species: string;
  habitat: string;
  design: string;
  realism: string;
  continents: string[];
  taxa: string[];
}
export const hik = {
  summary: hikSummary as {
    source: string;
    rows: number;
    verdicts: Record<string, number>;
    byIndicator: Record<string, Record<string, number>>;
    byComparison: Record<string, Record<string, number>>;
    byHabitat: Record<string, Record<string, number>>;
    /** comparison -> indicator -> verdict counts: the hierarchy of hypotheses as a grid. */
    byCell: Record<string, Record<string, Record<string, number>>>;
    byCellFreshwater: Record<string, Record<string, Record<string, number>>>;
  },
  freshwater: hikFreshwater as HikRow[],
};

export const FACETS = [
  { key: 'H', name: 'Hypothesis', question: 'What does the study claim?' },
  { key: 'O', name: 'Operationalization', question: 'How is it tested, with which variables and measures?' },
  { key: 'C', name: 'Context', question: 'Which ecological or experimental conditions matter?' },
  { key: 'E', name: 'Evidence', question: 'Does the evidence support, contradict, or stay neutral?' },
] as const;

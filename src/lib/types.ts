export type Facet = 'H' | 'O' | 'C' | 'E';
export type StudyId = 'sheath2015' | 'pettersen2016' | 'deng2025';

/** A highlight region on a rendered page, in normalized 0..1 page coordinates. */
export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface Anchor {
  section: string;
  pdfPage?: number;
  table?: string;
  figure?: string;
  boxes?: Box[];
  /** Full-text sources: the paragraph that contains the quote. */
  para?: string;
  sectionTitle?: string;
  /** How the anchor was produced: found in the PDF or full text, or in the OCR text of a scanned page. */
  method?: 'text-search' | 'ocr-search';
  /** OCR matches only: share of the quote's characters found in order (1 = exact). */
  score?: number;
}

/**
 * A table or figure of a paper, located by the pipeline from its caption:
 * a page and a caption box for a PDF, or an HTML anchor and the caption text for a full-text copy.
 */
export interface PaperFloat {
  pdfPage?: number;
  boxes?: Box[];
  id?: string;
  caption?: string;
}

/** One H, O, C or E statement, bound to the verbatim passage that supports it. */
export interface Item {
  id: string;
  facet: Facet;
  /** Alignment key: items with the same facet and aspect line up across studies. */
  aspect: string;
  label: string;
  summary: string;
  quote: string;
  anchor: Anchor;
  note?: string;
  /** Evidence statements: does the finding support or contradict "fewer enemies in the new range", or is it neutral? */
  stance?: Stance;
  stanceNote?: string;
}

export type Stance = 'supports' | 'contradicts' | 'neutral';

export type Comparison = 'HA' | 'AN';
export type Measure = 'richness' | 'prevalence' | 'abundance';
export type EnemySet = 'native-range' | 'all' | 'specialist';
export type Direction = 'lower' | 'equal' | 'higher' | 'absent';

/** A study result normalized so that any definition of the hypothesis can be applied to it. */
export interface Result {
  id: string;
  comparison: Comparison;
  measure: Measure;
  enemySet: EnemySet;
  direction: Direction;
  host?: string;
  text: string;
  evidence: string[];
  derivedNumbers?: Record<string, string>;
}

export interface ProfileValue {
  code: string[];
  text: string;
  items: string[];
}

export type Verdict = 'supported' | 'partial' | 'not-supported' | 'mixed' | 'not-tested';

export interface Study {
  id: StudyId;
  label: string;
  short: string;
  title: string;
  authors: string[];
  year: number;
  journal: string;
  volume: string;
  pages: string;
  doi: string;
  license: string;
  openCopy: {
    kind: 'pdf' | 'fulltext';
    pdf?: string;
    pagePrefix?: string;
    pageCount?: number;
    printedPageOffset?: number;
    printedPageStyle?: 'journal' | 'article';
    repository?: string;
    scanned?: boolean;
    /** Name of the OCR text layer in data/ocr/ used to verify a scanned copy. */
    ocr?: string;
    fulltext?: string;
    pmcid?: string;
    html?: string;
  };
  system: { hosts: string; hostsLong: string; parasites: string; region: string; design: string };
  headline: string;
  verdict: {
    authors: Verdict;
    authorsText: string;
    expert: { inSheet: boolean; code: string; verdict: string; codedHere?: boolean };
  };
  profile: Record<string, ProfileValue>;
  results: Result[];
  items: Item[];
  evidenceData: {
    kind: string;
    caption: string;
    source: string[];
    rows: Record<string, string | number>[];
    /** Hand-transcribed rows that the pipeline re-reads in the OCR text. */
    verify?: { pdfPage: number; label: string; field: string }[];
  };
}

export interface LensRule {
  comparisons: Comparison[];
  measures: Measure[];
  enemySets: EnemySet[] | null;
  requireAbsent: boolean;
  outcome: string | null;
}

export interface LensVariant {
  qid: string;
  short: string;
  plain: string;
  rule: LensRule;
}

export interface FormalVariant {
  qid: string;
  subject: string;
  relation: string;
  object: string;
  type: 'causal' | 'comparative';
  basedOn: string;
}

export interface Dimension {
  key: string;
  label: string;
  kind: 'meaning' | 'measurement' | 'context';
  why: string;
}

export interface FulltextSection {
  id: string;
  title: string;
  paragraphs: { id: string; text: string }[];
}

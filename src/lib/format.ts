import type { Anchor, Stance, Study, Verdict } from './types';

const BASE = import.meta.env.BASE_URL;

export const STUDY_COLOR: Record<string, string> = {
  sheath2015: 'var(--sheath)',
  pettersen2016: 'var(--pettersen)',
  deng2025: 'var(--deng)',
};

export function pageImage(study: Study, pdfPage: number): string {
  const n = String(pdfPage).padStart(2, '0');
  return `${BASE}pages/${study.openCopy.pagePrefix}-p${n}.webp`;
}

/** The page number printed on the article, as a reader would cite it. */
export function printedPage(study: Study, pdfPage?: number): string | null {
  if (!pdfPage || study.openCopy.printedPageOffset === undefined) return null;
  const n = pdfPage + study.openCopy.printedPageOffset;
  return study.openCopy.printedPageStyle === 'journal' ? `p. ${n}` : `p. ${n} of ${(study.openCopy.pageCount ?? 0) - 1}`;
}

export function pdfAtPage(study: Study, pdfPage?: number): string | null {
  const pdf = study.openCopy.pdf;
  if (!pdf) return null;
  const url = pdf.startsWith('http') ? pdf : `${BASE}${pdf}`;
  return pdfPage ? `${url}#page=${pdfPage}` : url;
}

export function doiUrl(study: Study): string {
  return `https://doi.org/${study.doi}`;
}

/** A precise human-readable location: section, printed page, table and figure. */
export function locationParts(study: Study, a: Anchor): string[] {
  const parts = [a.sectionTitle && study.openCopy.kind === 'fulltext' ? a.sectionTitle : a.section];
  const p = printedPage(study, a.pdfPage);
  if (p) parts.push(p);
  if (a.table) parts.push(a.table);
  if (a.figure) parts.push(a.figure);
  return parts.filter(Boolean) as string[];
}

/** "A", "A & B" or "A et al." from a list of surnames. */
function etAl(surnames: string[]): string {
  return surnames.length > 2 ? `${surnames[0]} et al.` : surnames.join(' & ');
}

/**
 * Short form of an author string as the expert sheet writes it, in either of its two styles:
 * "Kvach, Y. and Stepien, C. A." or "Genner MJ, Michel E and Todd JA".
 */
export function shortAuthors(authors: string): string {
  const surnames = authors
    .replace(/ and /g, ', ')
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part && !/^([A-Z]\.\s?)+$/.test(part)) // drop "C. A."
    .map((part) => part.replace(/\s+[A-Z]{1,4}$/, '')); // drop a trailing "MJ"
  return etAl(surnames);
}

export function citation(study: Study): string {
  const authors = etAl(study.authors.map((a) => a.split(' ').pop() ?? a));
  return `${authors} (${study.year}). ${study.title}. ${study.journal} ${study.volume}: ${study.pages}. https://doi.org/${study.doi}`;
}

export const VERDICT_TONE: Record<Verdict, string> = {
  supported: 'ok',
  partial: 'mixed',
  mixed: 'mixed',
  'not-supported': 'no',
  'not-tested': 'na',
};

export function expertTone(v: string): string {
  return v === 'Supported' ? 'ok' : v === 'Questioned' ? 'no' : v === 'Undecided' ? 'mixed' : 'na';
}

export const DIRECTION_GLYPH = { lower: '↓', equal: '=', higher: '↑', absent: '∅' } as const;
export const DIRECTION_LABEL = { lower: 'fewer in the new range', equal: 'no difference', higher: 'more in the new range', absent: 'none at all' } as const;

/** The task's three answers to "E": support, contradict, neutral. */
export const STANCE_LABEL: Record<Stance, string> = { supports: 'Supports', contradicts: 'Contradicts', neutral: 'Neutral' };
export const STANCE_TONE: Record<Stance, string> = { supports: 'ok', contradicts: 'no', neutral: 'na' };
export const STANCES: Stance[] = ['supports', 'contradicts', 'neutral'];

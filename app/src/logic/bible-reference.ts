export type BibleReference = {
  readonly book: string;
  readonly chapter: number;
  readonly verseStart: number | null;
  readonly verseEnd: number | null;
};

const REFERENCE_PATTERN = /^\s*((?:[1-3]\s*)?\p{L}[\p{L}\s.'-]*?)\s+(\d+)(?:\s*[,:]\s*(\d+)(?:\s*[-\u2013]\s*(\d+))?)?\s*$/u;

function isPositiveInteger(value: number): boolean {
  return Number.isInteger(value) && value >= 1;
}

function parseVerseRange(
  startText: string | undefined,
  endText: string | undefined,
): Pick<BibleReference, 'verseStart' | 'verseEnd'> | null {
  if (startText === undefined) return { verseStart: null, verseEnd: null };
  const verseStart = Number(startText);
  if (!isPositiveInteger(verseStart)) return null;
  if (endText === undefined) return { verseStart, verseEnd: verseStart };
  const verseEnd = Number(endText);
  if (!isPositiveInteger(verseEnd) || verseEnd < verseStart) return null;
  return { verseStart, verseEnd };
}

export function parseBibleReference(input: string): BibleReference | null {
  const match = REFERENCE_PATTERN.exec(input);
  if (!match) return null;
  const book = match[1].replace(/\s+/g, ' ').trim();
  const chapter = Number(match[2]);
  if (!book || !isPositiveInteger(chapter)) return null;
  const verses = parseVerseRange(match[3], match[4]);
  if (verses === null) return null;
  return { book, chapter, ...verses };
}

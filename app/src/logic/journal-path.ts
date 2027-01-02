import { fromIsoDate, toIsoDate } from './date';

const idPattern = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}$/;
const photoPattern = /^photos\/[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}\.jpg$/;

export function assertJournalId(value: string) {
  if (typeof value !== 'string' || idPattern.exec(value)?.[0] !== value) throw new Error('invalid-journal-id');
}

/** An opaque basename in the journal directory, not a caller-provided file URL. */
export function isJournalPhotoFile(value: unknown): value is string {
  return typeof value === 'string' && photoPattern.exec(value)?.[0] === value;
}

export function assertJournalVisitDate(value: string) {
  const date = typeof value === 'string' ? fromIsoDate(value) : null;
  if (!date || date.year < 1 || toIsoDate(date) !== value) throw new Error('invalid-visit-date');
}

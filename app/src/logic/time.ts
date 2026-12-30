export function parseTimeToMinutes(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
}

export function isValidTime(value: string): boolean {
  return parseTimeToMinutes(value) !== null;
}

export function minutesToTime(minutes: number): string {
  const normalized = ((Math.trunc(minutes) % 1440) + 1440) % 1440;
  const hours = Math.floor(normalized / 60);
  const rest = normalized % 60;
  return `${String(hours).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
}

export function normalizeTime(value: string): string | null {
  const minutes = parseTimeToMinutes(value);
  return minutes === null ? null : minutesToTime(minutes);
}

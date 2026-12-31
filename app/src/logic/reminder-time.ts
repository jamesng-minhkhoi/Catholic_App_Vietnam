export type ClockTime = { readonly hour: number; readonly minute: number };

export function validClockTime(value: ClockTime): boolean {
  return Number.isInteger(value.hour) && Number.isInteger(value.minute) && value.hour >= 0 && value.hour < 24 && value.minute >= 0 && value.minute < 60;
}

function minutes(time: ClockTime) { return time.hour * 60 + time.minute; }

export function isQuiet(time: ClockTime, start: ClockTime, end: ClockTime): boolean {
  const value = minutes(time);
  const from = minutes(start);
  const to = minutes(end);
  if (from === to) return false;
  return from < to ? value >= from && value < to : value >= from || value < to;
}

export function clockLabel(time: ClockTime): string {
  return `${String(time.hour).padStart(2, '0')}:${String(time.minute).padStart(2, '0')}`;
}

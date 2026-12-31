import { useState } from 'react';
import { useSelection } from '../provider';
import { useToday } from './use-today';

export function usePickDate() {
  const [selection, select] = useSelection();
  const today = useToday();
  const [date, set] = useState(selection ?? today);
  const value = new Date(date.year, date.month - 1, date.day);
  function onChange(next: Date) {
    if (!Number.isFinite(next.getTime())) return;
    set({ year: next.getFullYear(), month: next.getMonth() + 1, day: next.getDate() });
  }
  return { date, value, onChange, confirm: () => select(date), reset: () => select(undefined) };
}

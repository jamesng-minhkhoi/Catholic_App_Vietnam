export function decimalsOf(step: number): number {
  const text = String(step);
  const dot = text.indexOf('.');
  return dot < 0 ? 0 : text.length - dot - 1;
}

export function snap(value: number, min: number, max: number, step: number): number {
  if (max <= min || step <= 0) return min;
  const rounded = min + Math.round((value - min) / step) * step;
  const precision = Math.max(decimalsOf(min), decimalsOf(step));
  return Math.min(max, Math.max(min, Number(rounded.toFixed(precision))));
}

export function ratioOf(value: number, min: number, max: number): number {
  if (max <= min) return 0;
  return Math.min(1, Math.max(0, (value - min) / (max - min)));
}

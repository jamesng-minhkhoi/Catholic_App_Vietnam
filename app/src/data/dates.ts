const names = ['Chúa Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

const pad = (n: number) => String(n).padStart(2, '0');
export const iso = (y: number, m: number, d: number) => {
  const at = new Date(y, m, d);
  return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`;
};
export const parts = (date: string) => {
  const [y, m, d] = date.split('-').map(Number);
  return { y, m: m - 1, d };
};
export const weekday = (date: string) => {
  const { y, m, d } = parts(date);
  return names[new Date(y, m, d).getDay()];
};
/** T2 to T7, then CN. */
export const weekdayShort = (date: string) => {
  const { y, m, d } = parts(date);
  const n = new Date(y, m, d).getDay();
  return n === 0 ? 'CN' : `T${n + 1}`;
};
export const short = (date: string) => {
  const { m, d } = parts(date);
  return `${d}.${m + 1}`;
};

/** Weeks of a month, Monday first, each a full seven days. */
export function monthWeeks(y: number, m: number) {
  const lead = (new Date(y, m, 1).getDay() + 6) % 7;
  const count = new Date(y, m + 1, 0).getDate();
  const rows = Math.ceil((lead + count) / 7);
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: 7 }, (_, c) => {
      const d = r * 7 + c - lead + 1;
      return { date: iso(y, m, d), inMonth: d >= 1 && d <= count };
    }),
  );
}

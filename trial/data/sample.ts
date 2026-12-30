/**
 * SAMPLE DATA for the first working version.
 * No Scripture or prayer text is included: every sentence below is filler until a licence is in place.
 * Feast names, readings and dates still need checking against the official 2027 calendar.
 */
export const TODAY = '2026-12-30';

export type Day = { date: string; name: string; detail: string; image?: 'nativity' | 'mary' | 'epiphany'; great?: boolean };

export const days: Day[] = [
  { date: '2026-12-30', name: 'Trong tuần Bát Nhật Giáng\u00A0Sinh', detail: 'Áo lễ trắng', image: 'nativity' },
  { date: '2026-12-31', name: 'Trong tuần Bát Nhật Giáng\u00A0Sinh', detail: 'Thánh Silvester I, áo lễ trắng' },
  { date: '2027-01-01', name: 'Thánh Maria, Mẹ Thiên Chúa', detail: 'Lễ trọng, áo lễ trắng', image: 'mary', great: true },
  { date: '2027-01-02', name: 'Thánh Basiliô Cả và Thánh Grêgôriô Nadien', detail: 'Lễ nhớ, áo lễ trắng' },
  { date: '2027-01-03', name: 'Chúa Hiển Linh', detail: 'Lễ trọng, áo lễ trắng', image: 'epiphany', great: true },
];

/** Days with a dot in the month. */
export const greatDays = new Set(['2026-12-08', '2026-12-25', '2027-01-01', '2027-01-03']);

export type Verse = { n: number; text: string };
export type Reading = { id: string; title: string; reference: string; chapter?: number; paragraphs: Verse[][]; plain: string[] };

const filler =
  'Đây là đoạn văn giữ chỗ để xem cỡ chữ, khoảng cách dòng và dấu tiếng Việt. Bản văn bài đọc sẽ hiện ở đây khi có giấy phép.';

export const readings: Reading[] = [
  {
    id: 'first', title: 'Bài đọc I', reference: '1 Ga 2,12-17', chapter: 2,
    paragraphs: [
      [
        { n: 12, text: 'Đây là đoạn văn giữ chỗ để xem số câu và cỡ chữ.' },
        { n: 13, text: 'Bản văn sẽ hiện ở đây khi có giấy phép.' },
      ],
      [
        { n: 14, text: 'Câu được tô sáng trông như thế này, chạm giữ một câu để tô.' },
        { n: 15, text: 'Đoạn này cũng là chữ giữ chỗ để thấy khoảng cách khi đọc lâu.' },
      ],
    ],
    plain: [filler, filler, filler],
  },
  { id: 'psalm', title: 'Đáp ca', reference: 'Tv 95,7-10', paragraphs: [[{ n: 7, text: filler }], [{ n: 8, text: filler }]], plain: [] },
  { id: 'gospel', title: 'Tin Mừng', reference: 'Lc 2,36-40', chapter: 2, paragraphs: [[{ n: 36, text: filler }], [{ n: 37, text: filler }]], plain: [filler] },
];

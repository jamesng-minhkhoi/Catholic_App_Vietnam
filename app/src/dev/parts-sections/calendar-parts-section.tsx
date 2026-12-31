import { DayCell } from '@/components/day-cell';
import { MonthGrid } from '@/components/month-grid';
import { SectionHeading } from '@/primitives/section-heading';
import { Stack } from '@/primitives/stack';

const weeks = Array.from({ length: 5 }, (_, week) =>
  Array.from({ length: 7 }, (_, column) => {
    const day = week * 7 + column;
    if (day < 1 || day > 31) return null;
    return {
      key: String(day), day, label: day + ' tháng 12',
      today: day === 30, greatFeast: day === 8 || day === 25,
    };
  }),
);

const month = {
  monthLabel: 'Tháng 12', yearLabel: '2026', weekdays: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'],
  previousLabel: 'Tháng trước', nextLabel: 'Tháng sau',
  onPrevious: () => {}, onNext: () => {}, onChooseDay: () => {}, onToggleFold: () => {},
};

export function CalendarPartsSection() {
  return (
    <Stack gap="s12">
      <SectionHeading title="CalendarParts" />
      <MonthGrid {...month} weeks={weeks} foldLabel="Thu gọn" />
      <MonthGrid {...month} weeks={weeks.slice(-1)} folded foldLabel="Mở rộng" />
      <Stack direction="row" justify="space-between">
        <DayCell day={30} label="30 tháng 11" otherMonth />
        <DayCell day={12} label="12 tháng 12" chosen />
        <DayCell day={13} label="13 tháng 12" disabled />
        <DayCell day={14} label="14 tháng 12" picker />
      </Stack>
    </Stack>
  );
}

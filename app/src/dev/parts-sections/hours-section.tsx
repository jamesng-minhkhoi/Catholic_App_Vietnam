import { ChipRow } from '@/components/chip-row';
import { HourRow } from '@/components/hour-row';
import { MonthBreak } from '@/components/month-break';
import { Group } from '@/primitives/group';
import { Stack } from '@/primitives/stack';

const none = () => undefined;
const filters = [
  { key: 'near', label: 'Gần bạn', emoji: '⛪️' },
  { key: 'evening', label: 'Lễ chiều nay', emoji: '🌙' },
  { key: 'sunday', label: 'Chúa Nhật', emoji: '☀️' },
  { key: 'saved', label: 'Đã lưu', emoji: '🔖' },
];

export function HoursSection() {
  return (
    <Stack gap="s24">
      <Group>
        <HourRow first now name="Kinh Sáng" timeLabel="Bây giờ" label="Kinh Sáng, bây giờ" onPress={none} />
        <HourRow name="Kinh Giữa Ngày" timeLabel="Buổi trưa" label="Kinh Giữa Ngày, buổi trưa" onPress={none} />
        <HourRow name="Kinh Chiều" timeLabel="Buổi chiều" label="Kinh Chiều, buổi chiều" onPress={none} />
        <HourRow last name="Kinh Tối" timeLabel="Trước khi ngủ" label="Kinh Tối, trước khi ngủ" onPress={none} />
      </Group>
      <ChipRow fade items={filters} selectedKey="near" onChoose={none} />
      <MonthBreak variant="section" title="Tháng 1, 2027" />
    </Stack>
  );
}

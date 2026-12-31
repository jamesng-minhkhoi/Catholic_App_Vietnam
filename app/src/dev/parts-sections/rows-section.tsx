import { Row } from '@/components/row';
import { SectionHeading } from '@/primitives/section-heading';
import { Stack } from '@/primitives/stack';
import { Group } from '@/primitives/group';

export function RowsSection() {
  return (
    <Stack gap="s12">
      <SectionHeading title="Rows" />
      <Group>
        <Row label="Cỡ chữ" value="Vừa" divider onPress={() => {}} />
        <Row label="Màu trang" value="Theo máy" divider onPress={() => {}} />
        <Row label="Bản dịch Kinh Thánh" value="Bản mẫu" onPress={() => {}} />
      </Group>
      <Group>
        <Row variant="language" label="Ngôn ngữ" flag="🇻🇳" value="Tiếng Việt" divider onPress={() => {}} />
        <Row label="Giáo phận" value="Lịch chung" onPress={() => {}} />
      </Group>
      <Group>
        <Row label="Thánh lễ" value="Chúa Nhật, 17:30" divider onPress={() => {}} />
        <Row variant="value" label="Giờ đúng" value="18:00" divider />
        <Row variant="switch" label="Không còn lễ này" switchValue={false} onSwitchChange={() => {}} />
      </Group>
      <Group>
        <Row variant="choice" label="Theo máy" chosen divider onPress={() => {}} />
        <Row variant="choice" label="Tối" onPress={() => {}} />
      </Group>
    </Stack>
  );
}

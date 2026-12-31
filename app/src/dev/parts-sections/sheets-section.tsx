import { SheetHeader } from '@/components/sheet-header';
import { StatTile } from '@/components/stat-tile';
import { SavedNotice } from '@/components/saved-notice';
import { Message } from '@/components/message';
import { Empty } from '@/components/empty';
import { SectionHeading } from '@/primitives/section-heading';
import { Stack } from '@/primitives/stack';

export function SheetsSection() {
  return (
    <Stack gap="s12">
      <SectionHeading title="Sheets" />
      <SheetHeader title="Báo giờ sai" closeLabel="Đóng" onClose={() => {}} variant="tall" />
      <SheetHeader title="Chữ và màu trang" closeLabel="Đóng" onClose={() => {}} variant="glass" />
      <Stack direction="row" gap="s12">
        <Stack fill>
          <StatTile value="17:30" label="Thánh lễ gần nhất" highlight onPress={() => {}} />
        </Stack>
        <Stack fill>
          <StatTile value="3.1" label="Chúa Hiển Linh" onPress={() => {}} />
        </Stack>
      </Stack>
      <SavedNotice icon="no-internet" title="Không có mạng" detail="Đang dùng bản lưu ngày 30.12" />
      <Message message="Đã lưu" actionLabel="Hoàn tác" onAction={() => {}} />
      <Empty icon="bookmark" title="Chưa có ghi chú để xuất" />
    </Stack>
  );
}

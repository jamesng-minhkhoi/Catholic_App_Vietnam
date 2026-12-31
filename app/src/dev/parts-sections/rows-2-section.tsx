import { DownloadRow } from '@/components/download-row';
import { Row } from '@/components/row';
import { SectionHeading } from '@/primitives/section-heading';
import { Stack } from '@/primitives/stack';
import { Group } from '@/primitives/group';

export function Rows2Section() {
  return (
    <Stack gap="s12">
      <SectionHeading title="Rows2" />
      <Group>
        <DownloadRow title="Kinh Thánh" detail="96 MB" state="done" statusLabel="Đã tải" divider />
        <DownloadRow title="Kinh nguyện" state="downloading" detail="Đang tải" progress={45}
          progressLabel="Đã tải 45%" stopLabel="Dừng tải" onStop={() => {}} divider />
        <DownloadRow title="Giờ Kinh" state="waiting" detail="Đang chờ Wi-Fi" statusLabel="Đang chờ" divider />
        <DownloadRow title="Nhà thờ" state="failed" detail="Tải không thành công"
          retryLabel="Thử lại" onRetry={() => {}} divider />
        <DownloadRow title="Lịch" state="outdated" detail="Đã có bản mới" statusLabel="Có bản mới" />
      </Group>
      <Group>
        <Row variant="switch" label="Chỉ tải bằng Wi-Fi" switchValue onSwitchChange={() => {}} divider />
        <Row label="Tìm bản mới" loading divider />
        <Row label="Tải về" disabled unavailableReason="Cần có mạng để tải" />
      </Group>
    </Stack>
  );
}

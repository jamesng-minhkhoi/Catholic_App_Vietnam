import { FactLine } from '@/components/fact-line';
import { ResultRow } from '@/components/result-row';
import { SectionHeading } from '@/primitives/section-heading';
import { Stack } from '@/primitives/stack';

import { churchPhoto, heroPhoto } from '../images';

export function ChurchFactsSection() {
  return (
    <Stack gap="s12">
      <SectionHeading title="ChurchFacts" />
      <FactLine icon="pin" value="Địa chỉ mẫu" />
      <FactLine icon="clock" lines={[
        { label: 'Ngày thường', value: '17:30, 19:00' },
        { label: 'Thứ Bảy', value: '18:00' },
        { label: 'Chúa Nhật', value: '06:00, 08:00, 17:30' },
      ]} />
      <FactLine icon="phone" value="Số điện thoại mẫu" onPress={() => {}} />
      <FactLine icon="verified" value="Xác minh 12.12" actionLabel="Báo giờ sai" onAction={() => {}} />
      <ResultRow name="Giáo xứ Mẫu A" address="Địa chỉ mẫu" photo={churchPhoto}
        time="17:30" timeLabel="Lễ kế tiếp" soonest divider onPress={() => {}} />
      <ResultRow name="Giáo xứ Mẫu B" address="Địa chỉ mẫu" photo={heroPhoto}
        time="18:00" timeLabel="Lễ kế tiếp" divider onPress={() => {}} />
      <ResultRow name="Giáo xứ Mẫu A" address="Địa chỉ mẫu" noTimeLabel="Chưa có giờ" />
    </Stack>
  );
}

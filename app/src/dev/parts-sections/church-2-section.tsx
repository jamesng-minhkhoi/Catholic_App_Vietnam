import { ChurchCard } from '@/components/church-card';
import { SectionHeading } from '@/primitives/section-heading';
import { Stack } from '@/primitives/stack';

import { churchPhoto } from '../images';

const sample = { name: 'Giáo xứ Mẫu A', address: 'Địa chỉ mẫu', photoLabel: 'Giáo xứ Mẫu A' };

export function Church2Section() {
  return (
    <Stack gap="s12">
      <SectionHeading title="Church2" />
      <ChurchCard {...sample} photo={churchPhoto} noTimeLabel="Chưa có giờ" />
      <ChurchCard {...sample} time="17:30" timeLabel="Lễ kế tiếp" />
    </Stack>
  );
}

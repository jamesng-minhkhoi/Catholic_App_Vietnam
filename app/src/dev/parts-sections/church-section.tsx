import { ChurchCard } from '@/components/church-card';
import { SectionHeading } from '@/primitives/section-heading';
import { Stack } from '@/primitives/stack';

import { churchPhoto, heroPhoto, patronPhoto } from '../images';

export function ChurchSection() {
  return (
    <Stack gap="s12">
      <SectionHeading title="Church" />
      <ChurchCard name="Giáo xứ Mẫu A" address="Địa chỉ mẫu" photo={churchPhoto}
        photoLabel="Giáo xứ Mẫu A" avatar={patronPhoto} avatarLabel="Bổn mạng mẫu"
        distance="1,2 km" time="17:30" timeLabel="Lễ kế tiếp" soonest onPress={() => {}} />
      <ChurchCard name="Giáo xứ Mẫu B" address="Địa chỉ mẫu" photo={heroPhoto}
        photoLabel="Giáo xứ Mẫu B" distance="2,4 km" time="18:00" timeLabel="Lễ kế tiếp" onPress={() => {}} />
    </Stack>
  );
}

import { ChurchCard } from '@/components/church-card';
import { SectionHeading } from '@/primitives/section-heading';
import { Stack } from '@/primitives/stack';

export function Church3Section() {
  return (
    <Stack gap="s12">
      <SectionHeading title="Church3" />
      <ChurchCard name="Giáo xứ Mẫu A" address="Địa chỉ mẫu" photoLabel="Giáo xứ Mẫu A" loading />
    </Stack>
  );
}

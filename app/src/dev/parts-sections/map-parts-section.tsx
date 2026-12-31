import { MapPin } from '@/components/map-pin';
import { MapCard } from '@/components/map-card';
import { FloatingMapButton } from '@/components/floating-map-button';
import { SectionHeading } from '@/primitives/section-heading';
import { Stack } from '@/primitives/stack';
import { Photo } from '@/primitives/photo';
import { useTheme } from '@/theme/use-theme';

import { Box } from '../box';
import { churchPhoto, heroPhoto } from '../images';

export function MapPartsSection() {
  const theme = useTheme();
  return (
    <Stack gap="s12">
      <SectionHeading title="MapParts" />
      <Stack direction="row" justify="space-between">
        <MapPin label="18:00" time="18:00" onPress={() => {}} />
        <MapPin label="17:30" time="17:30" chosen onPress={() => {}} />
        <MapPin label="Chưa có giờ" noTimeLabel="Chưa có giờ" onPress={() => {}} />
      </Stack>
      <Box style={{ height: theme.size.churchPhotoHeight }}>
        <Photo source={heroPhoto} label="Giáo xứ Mẫu B" />
        <Box style={{ position: 'absolute', bottom: theme.space.s12, left: theme.space.s12, right: theme.space.s12 }}>
          <MapCard name="Giáo xứ Mẫu A" address="Địa chỉ mẫu, 1,2 km" photo={churchPhoto}
            time="17:30" timeLabel="Lễ kế tiếp" soonest onPress={() => {}} />
        </Box>
      </Box>
      <Stack align="center">
        <FloatingMapButton label="Bản đồ" onPress={() => {}} />
        <FloatingMapButton label="Bản đồ" disabled />
      </Stack>
    </Stack>
  );
}

import { AppText } from '@/primitives/app-text';
import { Avatar } from '@/primitives/avatar';
import { FactChip } from '@/primitives/fact-chip';
import { Photo } from '@/primitives/photo';
import { SectionHeading } from '@/primitives/section-heading';
import { SoftEdge } from '@/primitives/soft-edge';
import { Stack } from '@/primitives/stack';
import { Thumb } from '@/primitives/thumb';
import { vi } from '@/i18n/vi';
import { useTheme } from '@/theme/use-theme';

import { Box } from '../box';
import { feastPhoto, heroPhoto, maryPhoto, thumbPhoto } from '../images';

function PhotoSamples() {
  const theme = useTheme();
  return (
    <Stack gap="s12">
      <Box style={{ height: theme.size.churchPhotoHeight }}>
        <Photo source={heroPhoto} label={vi.tabs.today} />
      </Box>
      <Box style={{ height: theme.size.churchPhotoHeight }}>
        <Photo label={vi.common.notFound} />
      </Box>
      <Stack direction="row" gap="s16" align="center">
        <Avatar source={heroPhoto} label="Avatar with picture" size="avatar" />
        <Avatar label="Avatar without picture" size="avatar" />
        <Avatar source={maryPhoto} label="Avatar large with picture" size="avatarPage" />
        <Avatar label="Avatar large without picture" size="avatarPage" />
      </Stack>
      <Stack direction="row" gap="s16" align="center">
        <Thumb source={feastPhoto} label={vi.tabs.today} variant="feast" />
        <Thumb source={thumbPhoto} label={vi.tabs.today} variant="saint" />
      </Stack>
    </Stack>
  );
}

function OverlaySamples() {
  const theme = useTheme();
  return (
    <Stack gap="s16">
      <Box style={{ height: theme.edge.photoWordsHeight, borderRadius: theme.radius.photo, overflow: 'hidden' }}>
        <Photo source={heroPhoto} label={vi.tabs.today} />
        <SoftEdge variant="photoWords" placement="bottom" />
        <Box style={{ position: 'absolute', left: theme.space.s16, right: theme.space.s16, bottom: theme.space.s16 }}>
          <AppText type="title" tone="onPhoto">{vi.tabs.today}</AppText>
        </Box>
      </Box>
      <Box style={{ height: theme.size.feastCard, borderRadius: theme.radius.photo, overflow: 'hidden' }}>
        <Photo source={feastPhoto} label={vi.tabs.today} />
        <Box style={{ position: 'absolute', right: theme.space.s12, bottom: theme.space.s12 }}>
          <FactChip icon="pin" value="FactChip" />
        </Box>
      </Box>
    </Stack>
  );
}

export function PicturesSection() {
  return (
    <Stack gap="s20">
      <SectionHeading title="Pictures" />
      <PhotoSamples />
      <OverlaySamples />
    </Stack>
  );
}

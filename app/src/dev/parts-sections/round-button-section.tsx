import { Photo } from '@/primitives/photo';
import { RoundButton } from '@/primitives/round-button';
import { SectionHeading } from '@/primitives/section-heading';
import { Stack } from '@/primitives/stack';
import { vi } from '@/i18n/vi';
import { useTheme } from '@/theme/use-theme';

import { Box } from '../box';
import { heroPhoto } from '../images';

export function RoundButtonSection() {
  const theme = useTheme();
  return (
    <Stack gap="s20">
      <SectionHeading title="RoundButton" />
      <Stack gap="s12">
        <Stack direction="row" gap="s16" align="center">
          <RoundButton label={vi.common.save} icon="bookmark" variant="light" size="roundButton" onPress={() => {}} />
          <RoundButton label={vi.common.save} icon="bookmark" variant="light" size="verseActionButton" onPress={() => {}} />
          <RoundButton label={vi.common.saved} icon="bookmark-solid" variant="light" size="roundButton" selected onPress={() => {}} />
          <RoundButton label={vi.common.save} icon="bookmark" variant="light" size="roundButton" disabled onPress={() => {}} />
        </Stack>
        <Box
          style={{
            backgroundColor: theme.color.buttonOnBlackText,
            borderRadius: theme.radius.group,
            padding: theme.space.s16,
          }}
        >
          <Stack direction="row" gap="s16" align="center">
            <RoundButton label={vi.common.save} icon="bookmark-solid" variant="onBlack" size="roundButton" onPress={() => {}} />
            <RoundButton label={vi.bibleReader.share} icon="share" variant="onBlack" size="verseActionButton" onPress={() => {}} />
          </Stack>
        </Box>
        <Box style={{ height: theme.size.feastCard, borderRadius: theme.radius.photo, overflow: 'hidden' }}>
          <Photo source={heroPhoto} label={vi.common.read} />
          <Box style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
            <Stack direction="row" gap="s16">
              <RoundButton label={vi.common.save} icon="bookmark" variant="onPhoto" size="roundButton" onPress={() => {}} />
              <RoundButton label={vi.bibleReader.share} icon="share" variant="onPhoto" size="verseActionButton" onPress={() => {}} />
            </Stack>
          </Box>
        </Box>
      </Stack>
    </Stack>
  );
}

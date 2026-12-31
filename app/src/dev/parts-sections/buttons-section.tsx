import { Button } from '@/primitives/button';
import { SectionHeading } from '@/primitives/section-heading';
import { Stack } from '@/primitives/stack';
import { vi } from '@/i18n/vi';
import { useTheme } from '@/theme/use-theme';

import { Box } from '../box';

export function ButtonsSection() {
  const theme = useTheme();
  return (
    <Stack gap="s20">
      <SectionHeading title="Buttons" />
      <Stack gap="s12">
        <Button label={vi.common.send} variant="main" onPress={() => {}} />
        <Button label={vi.common.save} variant="second" onPress={() => {}} />
        <Box
          style={{
            backgroundColor: theme.color.photoBackdrop,
            borderRadius: theme.radius.group,
            padding: theme.space.s16,
          }}
        >
          <Button label={vi.common.read} variant="onBlack" onPress={() => {}} />
        </Box>
        <Button label={vi.common.openSettings} variant="text" onPress={() => {}} />
        <Button label={vi.common.map} variant="compact" onPress={() => {}} />
        <Button label={vi.common.send} variant="main" leadingIcon="bookmark" onPress={() => {}} />
        <Button
          label={vi.common.send}
          variant="main"
          disabled
          unavailableReason={vi.common.unlicensedText}
          onPress={() => {}}
        />
        <Button
          label={vi.common.send}
          variant="main"
          busy
          busyLabel={vi.common.sending}
          onPress={() => {}}
        />
        <Button label={vi.common.next} variant="main" fullWidth onPress={() => {}} />
      </Stack>
    </Stack>
  );
}

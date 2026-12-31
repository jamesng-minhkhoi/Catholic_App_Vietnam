import { AppText } from '@/primitives/app-text';
import { Icon } from '@/primitives/icon';
import { iconNames } from '@/primitives/parts/icon-paths';
import { SectionHeading } from '@/primitives/section-heading';
import { Stack } from '@/primitives/stack';
import { useTheme } from '@/theme/use-theme';

import { Box } from '../box';

export function IconsSection() {
  const theme = useTheme();
  return (
    <Stack gap="s20">
      <SectionHeading title="Icons" />
      <Stack direction="row" wrap gap="s8">
        {iconNames.map((name) => (
          <Box key={name} style={{ width: theme.size.avatar * 2 }}>
            <Stack gap="s4" align="center">
              <Icon name={name} label={name} />
              <AppText type="small" tone="textQuiet" align="center">{name}</AppText>
            </Stack>
          </Box>
        ))}
      </Stack>
    </Stack>
  );
}

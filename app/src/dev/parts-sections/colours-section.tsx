import { AppText } from '@/primitives/app-text';
import { SectionHeading } from '@/primitives/section-heading';
import { Stack } from '@/primitives/stack';
import { useTheme, type ColorName, type TypeName } from '@/theme/use-theme';

import { Box } from '../box';

const typeNames: readonly TypeName[] = [
  'numberPage', 'number', 'title', 'name', 'section', 'reading', 'body', 'button', 'label',
  'dropCap', 'cardTitle', 'calendarDay', 'chip', 'compactButton', 'timelineDay', 'small',
  'tabLabel', 'textSizeLargeGlyph',
];

export function ColoursSection() {
  const theme = useTheme();
  const colourNames = Object.keys(theme.color) as ColorName[];
  return (
    <Stack gap="s20">
      <SectionHeading title="Colours and text styles" />
      <Stack gap="s12">
        <Stack direction="row" wrap gap="s12">
          {colourNames.map((name) => (
            <Box key={name} style={{ width: theme.size.avatarPage * 2 }}>
              <Stack gap="s4">
                <Box
                  accessible={false}
                  style={{
                    height: theme.size.avatar,
                    borderRadius: theme.radius.group,
                    backgroundColor: theme.color[name],
                    borderWidth: 1,
                    borderColor: theme.color.divider,
                  }}
                />
                <AppText type="small" tone="textQuiet">{name}</AppText>
              </Stack>
            </Box>
          ))}
        </Stack>
      </Stack>
      <Stack gap="s8">
        {typeNames.map((name) => (
          <AppText key={name} type={name}>{name}</AppText>
        ))}
      </Stack>
    </Stack>
  );
}

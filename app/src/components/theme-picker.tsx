import { AppText } from '@/primitives/app-text';
import { Press } from '@/primitives/press';
import { Box } from '@/primitives/parts/box';
import { Stack } from '@/primitives/stack';
import { ThemeScope } from '@/theme/use-theme';

export type ThemePickerValue = 'light' | 'dark';

export type ThemePickerProps = {
  lightLabel: string;
  darkLabel: string;
  glyph: string;
  value: ThemePickerValue;
  onChange?: (value: ThemePickerValue) => void;
};

function tile(
  mode: ThemePickerValue,
  label: string,
  glyph: string,
  chosen: boolean,
  onPress: () => void,
) {
  return (
    <Press
      key={mode}
      label={label}
      role="radio"
      checked={chosen}
      onPress={onPress}
      fill
    >
      <ThemeScope mode={mode}>
        <Box
          fill
          minHeight="rowResultMin"
          radius="group"
          background={mode === 'light' ? 'page' : 'group'}
          align="center"
          justify="center"
          gap="pairTight"
          border={chosen ? 'chosen' : 'none'}
        >
          <AppText type="section" tone="text">{glyph}</AppText>
          <AppText type="label" tone="text">{label}</AppText>
        </Box>
      </ThemeScope>
    </Press>
  );
}

export function ThemePicker({ lightLabel, darkLabel, glyph, value, onChange }: ThemePickerProps) {
  return (
    <Stack direction="row" gap="groupTight" align="stretch">
      {tile('light', lightLabel, glyph, value === 'light', () => onChange?.('light'))}
      {tile('dark', darkLabel, glyph, value === 'dark', () => onChange?.('dark'))}
    </Stack>
  );
}

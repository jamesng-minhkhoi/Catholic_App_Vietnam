import { Text } from 'react-native';

import { useTheme } from '@/theme/use-theme';

export type FlagGlyphProps = {
  flag: string;
};

export function FlagGlyph({ flag }: FlagGlyphProps) {
  const theme = useTheme();
  return (
    <Text
      accessible={false}
      importantForAccessibility="no"
      allowFontScaling
      style={{
        fontSize: theme.size.emojiFlagList,
        lineHeight: theme.size.emojiFlagList,
        color: theme.color.text,
      }}
    >
      {flag}
    </Text>
  );
}

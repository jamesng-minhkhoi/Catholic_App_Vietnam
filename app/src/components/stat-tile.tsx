import { useLargeText } from '@/primitives/parts/use-large-text';
import { AppText } from '@/primitives/app-text';
import { RaisedSurface } from '@/primitives/parts/raised-surface';
import { spoken } from '@/primitives/parts/spoken';
import { useTappable } from '@/primitives/parts/use-tappable';
import { useTheme } from '@/theme/use-theme';

export type StatTileProps = {
  value?: string;
  label: string;
  highlight?: boolean;
  spokenLabel?: string;
  onPress?: () => void;
};

export function StatTile({ value, label, highlight, spokenLabel, onPress }: StatTileProps) {
  const large = useLargeText();
  const theme = useTheme();
  const spokenText = spokenLabel ?? spoken(label, value);
  const tap = useTappable({ label: spokenText, onPress });
  const pressableProps = onPress
    ? tap.pressableProps
    : { accessible: true, accessibilityLabel: spokenText };
  const [padTop, padRight, padBottom, padLeft] = theme.padding.statTile;

  return (
    <RaisedSurface grow
      radius={theme.radius.group}
      backgroundColor={theme.color.group}
      focusOutline={tap.focusStyle}
      animated={tap.animatedStyle}
      pressableStyle={{
        paddingTop: padTop,
        paddingRight: padRight,
        paddingBottom: padBottom,
        paddingLeft: padLeft,
        gap: theme.gap.pairTight,
      }}
      pressableProps={pressableProps}
    >
      {value ? (
        <AppText type="number" fitNumber={large} tone={highlight ? 'red' : 'text'}>{value}</AppText>
      ) : null}
      <AppText type="label" tone="textQuiet">{label}</AppText>
    </RaisedSurface>
  );
}

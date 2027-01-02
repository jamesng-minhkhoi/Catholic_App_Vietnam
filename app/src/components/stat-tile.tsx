import { EditorialFeast } from '@/primitives/parts/editorial-feast';
import type { PictureSource } from '@/primitives/parts/picture';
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
  editorial?: { source?: PictureSource; mass: string; onMass: () => void };
};

export function StatTile({ value, label, highlight, spokenLabel, onPress, editorial }: StatTileProps) {
  const large = useLargeText();
  const theme = useTheme();
  const spokenText = spokenLabel ?? spoken(label, value);
  const tap = useTappable({ label: spokenText, onPress });
  const pressableProps = onPress
    ? tap.pressableProps
    : { accessible: true, accessibilityLabel: spokenText };
  const [padTop, padRight, padBottom, padLeft] = theme.padding.statTile;
  if (editorial && value && onPress) return <EditorialFeast date={value} name={label} label={spokenText} source={editorial.source} mass={editorial.mass} onFeast={onPress} onMass={editorial.onMass} />;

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

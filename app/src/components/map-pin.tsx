import { AppText } from '@/primitives/app-text';
import { RaisedSurface } from '@/primitives/parts/raised-surface';
import { useTappable } from '@/primitives/parts/use-tappable';
import { Stack } from '@/primitives/stack';
import { useTheme } from '@/theme/use-theme';

export type MapPinProps = {
  time?: string;
  count?: string;
  noTimeLabel?: string;
  label: string;
  chosen?: boolean;
  onPress?: () => void;
};

export function MapPin({ time, count, noTimeLabel, label, chosen, onPress }: MapPinProps) {
  const theme = useTheme();
  const { animatedStyle, focusStyle, pressableProps } = useTappable({
    label,
    selected: chosen,
    onPress,
  });
  const text = time ?? count ?? noTimeLabel;

  if (!text) return null;

  return (
    <Stack direction="row">
      <RaisedSurface
        radius={theme.radius.pill}
        backgroundColor={chosen ? theme.color.mapPinChosenBg : undefined}
        gradient={chosen ? null : theme.gradient.buttonSecond}
        shadow={chosen ? theme.shadow.mapPinChosen : theme.shadow.buttonSecond}
        focusOutline={focusStyle}
        animated={animatedStyle}
        pressableStyle={{
          minHeight: theme.size.mapPin,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: theme.padding.chipHorizontal,
        }}
        pressableProps={pressableProps}
      >
        <AppText type="body" tone={chosen ? 'mapPinChosenText' : 'text'}>{text}</AppText>
      </RaisedSurface>
    </Stack>
  );
}

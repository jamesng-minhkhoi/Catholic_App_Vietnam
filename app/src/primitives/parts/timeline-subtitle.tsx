import { Path, Svg } from 'react-native-svg';

import { AppText } from '@/primitives/app-text';
import { Box } from '@/primitives/parts/box';
import { chasuble } from '@/primitives/parts/icon-paths';
import { useLargeText } from '@/primitives/parts/use-large-text';
import { useTheme } from '@/theme/use-theme';

const fills = {
  white: 'vestmentWhite', red: 'vestmentRed', green: 'vestmentGreen',
  purple: 'vestmentPurple', rose: 'vestmentRose', black: 'vestmentBlack',
} as const;

export type VestmentVariant = keyof typeof fills | 'unverified';
type Props = { text: string; vestmentVariant?: VestmentVariant; onPhoto?: boolean };

function Chasuble({ variant, onPhoto, large }: { variant: VestmentVariant; onPhoto?: boolean; large: boolean }) {
  const { color, size } = useTheme();
  const side = large ? size.vestmentLarge : size.iconSmall;
  const scale = 24 / side;
  const fill = variant === 'unverified' ? undefined : color[fills[variant]];
  const band = fill === color.vestmentWhite || fill === color.vestmentRose ? color.vestmentBlack : color.vestmentWhite;
  return (
    <Box accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={side} height={side} viewBox="0 0 24 24" fill="none" strokeLinejoin="round">
        {fill && <>
          <Path d={chasuble.garment} fill={fill} />
          <Path d={chasuble.band} stroke={band} strokeWidth={scale * (large ? size.vestmentBandLarge : size.vestmentBand)} />
        </>}
        <Path d={chasuble.garment} stroke={onPhoto ? color.onPhoto : color.text}
          strokeWidth={scale * (large ? size.vestmentOutlineLarge : size.vestmentOutline)}
          strokeDasharray={fill ? undefined : '3 2'} />
      </Svg>
    </Box>
  );
}

export function TimelineSubtitle({ text, vestmentVariant, onPhoto }: Props) {
  const { dark } = useTheme();
  const large = useLargeText();
  const tone = onPhoto ? 'onPhoto' : 'textQuiet';
  if (vestmentVariant === undefined) return <AppText type="label" tone={tone}>{text}</AppText>;

  return (
    <Box direction="row" align={large ? 'flex-start' : 'center'} gap={large ? 'groupTight' : 'rowAccessory'}>
      <Chasuble variant={vestmentVariant} large={large} onPhoto={onPhoto} />
      <Box fill>
        <AppText type="label" tone={dark || onPhoto ? tone : 'text'}>{text}</AppText>
      </Box>
    </Box>
  );
}

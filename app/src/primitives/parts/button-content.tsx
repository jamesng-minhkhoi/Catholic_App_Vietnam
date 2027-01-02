import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';
import { StyleSheet, View } from 'react-native';

import { useTheme, type ColorName, type TypeName } from '@/theme/use-theme';
import { useReducedMotionSafe } from '@/theme/motion';

import { AppText } from '../app-text';
import { Icon, type IconName } from '../icon';
import { SpinnerFace } from './spinner-face';
import { useSpinnerDelay } from '../spinner';

export type ButtonContentProps = {
  wrap?: boolean;
  busy?: boolean;
  completed?: boolean;
  label: string;
  type: TypeName;
  tone: ColorName;
  leadingIcon?: IconName;
};

export function ButtonContent({ wrap, busy, completed, label, type, tone, leadingIcon }: ButtonContentProps) {
  const theme = useTheme();
  const reduced = useReducedMotionSafe();
  const spinning = useSpinnerDelay(Boolean(busy));
  const checked = completed && !busy;
  return (
    <>
      <View style={[styles.content, wrap && { flexDirection: 'column', width: '100%' }, { gap: theme.gap.buttonIcon }, (spinning || checked) && styles.hiddenLabel]}>
        {leadingIcon ? <Icon name={leadingIcon} size="iconSmall" tone={tone} /> : null}
        <AppText type={type} tone={tone} align="center">{label}</AppText>
      </View>
      {spinning || checked ? (
        <Animated.View key={String(checked)} style={styles.spinner}
          entering={reduced ? undefined : FadeIn.duration(theme.motion.buttonLoadingMs).reduceMotion(ReduceMotion.System)}>
          {checked ? <Icon name="check" size="iconSmall" tone={tone} /> : <SpinnerFace active tone={tone} />}
        </Animated.View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  hiddenLabel: { opacity: 0 },
  spinner: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
});

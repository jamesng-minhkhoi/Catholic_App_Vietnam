import { useState } from 'react';
import { StyleSheet, View, type AccessibilityActionEvent } from 'react-native';
import Animated from 'react-native-reanimated';

import { useTheme } from '@/theme/use-theme';

import { ratioOf } from './parts/slider-math';
import { useSliderControl } from './parts/use-slider-control';

export type SliderProps = {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  label: string;
  valueLabel?: string;
  disabled?: boolean;
};

function handleAction(event: AccessibilityActionEvent, adjust: (direction: 'increment' | 'decrement') => void) {
  const name = event.nativeEvent.actionName;
  if (name === 'increment' || name === 'decrement') adjust(name);
}

export function Slider({ value, min, max, step, onChange, label, valueLabel, disabled }: SliderProps) {
  const theme = useTheme();
  const [trackWidth, setTrackWidth] = useState(0);
  const control = useSliderControl({ value, min, max, step, trackWidth, disabled, onChange });
  const ratio = ratioOf(value, min, max);
  const [thumbWidth, thumbHeight] = theme.size.sliderThumb;
  const trackHeight = theme.size.sliderTrack;
  const thumbLeft = ratio * Math.max(0, trackWidth - thumbWidth);

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min, max, now: value, text: valueLabel }}
      accessibilityState={{ disabled: Boolean(disabled) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(event) => handleAction(event, control.adjust)}
      onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
      {...control.panHandlers}
      style={{ minHeight: theme.size.touchMin, justifyContent: 'center' }}
    >
      <View pointerEvents="none" style={{ height: trackHeight, borderRadius: theme.radius.pill, backgroundColor: theme.color.trackOff }}>
        <View style={{ height: trackHeight, width: `${ratio * 100}%`, borderRadius: theme.radius.pill, backgroundColor: theme.color.trackFill }} />
        <Animated.View
          style={[
            styles.thumb,
            {
              width: thumbWidth,
              height: thumbHeight,
              borderRadius: theme.radius.pill,
              backgroundColor: theme.color.onPhoto,
              boxShadow: theme.shadow.sliderThumb,
              left: thumbLeft,
              top: (trackHeight - thumbHeight) / 2,
            },
            control.thumbStyle,
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  thumb: { position: 'absolute' },
});

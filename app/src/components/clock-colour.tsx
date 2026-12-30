import { useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useCallback } from 'react';
import { Appearance } from 'react-native';

type Props = { on: 'photo' | 'white' | 'black'; darkBars?: boolean };

/** Set by whichever screen is in front: the colour of the phone's clock, and dark glass for pages that end in black. */
export function ClockColour({ on, darkBars = on === 'black' }: Props) {
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle(on === 'white' ? 'dark' : 'light');
      Appearance.setColorScheme(darkBars ? 'dark' : 'light');
    }, [on, darkBars]),
  );
  return null;
}

import { createContext } from 'react';
import type { TextProps } from 'react-native';

export const TextScaleContext = createContext<Pick<TextProps, 'maxFontSizeMultiplier'>>({});

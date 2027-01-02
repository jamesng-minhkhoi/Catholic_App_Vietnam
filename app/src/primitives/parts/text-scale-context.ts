import { createContext } from 'react';
import type { TextProps } from 'react-native';

export const TextScaleContext = createContext<Pick<TextProps, 'maxFontSizeMultiplier'>>({});

// Large display headings must retain 200% scaling but not split words at the OS AX maximum.
export const displayHeadingScale = { maxFontSizeMultiplier: 2 };

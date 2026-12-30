import { Easing } from 'react-native-reanimated';

// Values come from ../design/tokens.json. Change them there first.
export const color = {
  red: '#D42F17',
  redOnBlack: '#FF6A4D',
  text: '#1D1D1F',
  quiet: '#68686D',
  largeGrey: '#6F6F75',
  group: '#F7F7F7',
  divider: '#E5E5EA',
  page: '#FFFFFF',
  black: '#000000',
  quietOnBlack: '#AEAEB2',
  greyOnBlack: '#98989F',
  onGlass: '#454549',
  highlight: '#FFF1A3',
  highlightOnBlack: '#5C4B10',
} as const;

export const font = { regular: 'HankenGrotesk_400Regular', medium: 'HankenGrotesk_500Medium' } as const;

export const type = {
  title: { fontFamily: font.regular, fontSize: 34, lineHeight: 44, letterSpacing: -0.68 },
  number: { fontFamily: font.regular, fontSize: 44, lineHeight: 50, letterSpacing: -1.54 },
  section: { fontFamily: font.regular, fontSize: 22, lineHeight: 30 },
  body: { fontFamily: font.regular, fontSize: 17, lineHeight: 24 },
  button: { fontFamily: font.medium, fontSize: 17, lineHeight: 24 },
  label: { fontFamily: font.regular, fontSize: 15, lineHeight: 21 },
  tiny: { fontFamily: font.regular, fontSize: 13, lineHeight: 18 },
} as const;

export const shadow = {
  raised:
    '0 0 0 2px #FFFFFF, 0 0 1px 2.5px rgba(0,0,0,0.11), 0 2px 2px 2px rgba(0,0,0,0.13), 0 6px 14px rgba(0,0,0,0.07)',
  chosen: 'inset 0 2px 4px rgba(0,0,0,0.16), 0 0 0 2px #FFFFFF, 0 2px 3px 2px rgba(0,0,0,0.05)',
  main: 'inset 0 1.5px 1px rgba(255,255,255,0.38), 0 2px 2px rgba(90,15,5,0.32), 0 8px 16px -4px rgba(212,47,23,0.28)',
  roundOnBlack: 'inset 0 1px 1px rgba(255,255,255,0.18), 0 2px 3px rgba(0,0,0,0.6)',
} as const;

export const motion = {
  press: 80,
  release: 150,
  fast: 250,
  resize: 300,
  medium: 350,
  slow: 400,
  curve: Easing.bezier(0.22, 1, 0.36, 1),
} as const;

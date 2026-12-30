import { Circle, Path, Svg } from 'react-native-svg';

// Paths come from ../design/icons. The line stays about 2 pt on screen, 2.5 for chevrons and close.
const paths = {
  left: 'M15 5.3l-4.3 4.3a3.4 3.4 0 0 0 0 4.8l4.3 4.3',
  right: 'M9 5.3l4.3 4.3a3.4 3.4 0 0 1 0 4.8L9 18.7',
  close: 'M6 6l12 12M18 6L6 18',
  moon: 'M20 14.2A8.4 8.4 0 1 1 9.8 4a6.8 6.8 0 0 0 10.2 10.2z',
  sun: 'M12 2.8v1.7M12 19.5v1.7M2.8 12h1.7M19.5 12h1.7M5.5 5.5l1.2 1.2M17.3 17.3l1.2 1.2M18.5 5.5l-1.2 1.2M6.7 17.3l-1.2 1.2',
  save: 'M8.7 3.5h6.6A2.7 2.7 0 0 1 18 6.2v12.6a1.3 1.3 0 0 1-2.06 1.06l-3-2.16a1.6 1.6 0 0 0-1.88 0l-3 2.16A1.3 1.3 0 0 1 6 18.8V6.2A2.7 2.7 0 0 1 8.7 3.5z',
} as const;

type Props = { name: keyof typeof paths; size?: number; color: string; solid?: boolean };

export function Icon({ name, size = 22, color, solid = false }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={(name === 'left' || name === 'right' || name === 'close' ? 60 : 48) / Math.min(size, 27)} strokeLinecap="round" strokeLinejoin="round">
      {name === 'sun' && <Circle cx={12} cy={12} r={4} />}
      <Path d={paths[name]} fill={solid ? color : 'none'} />
    </Svg>
  );
}

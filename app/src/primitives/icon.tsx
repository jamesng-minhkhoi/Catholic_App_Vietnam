import { Circle, Ellipse, Path, Rect, Svg } from 'react-native-svg';

import { useTheme, type ColorName } from '@/theme/use-theme';

import {
  iconShapes,
  lightGlyphIcons,
  type IconName,
  type IconPaint,
  type IconShape,
} from './parts/icon-paths';

export type { IconName } from './parts/icon-paths';

export type IconSizeName =
  | 'iconChevron'
  | 'iconFactChip'
  | 'iconClear'
  | 'iconSmall'
  | 'icon'
  | 'iconVerseAction'
  | 'iconLarge'
  | 'iconTab'
  | 'iconEmpty'
  | 'iconNoPhoto';

export type IconProps = {
  down?: boolean;
  name: IconName;
  size?: IconSizeName;
  tone?: ColorName;
  cutoutTone?: ColorName;
  label?: string;
};

const VIEW_BOX = 24;
const LIGHT_GLYPH_STROKE = 2.5;
const SOLID_STROKE = 1.9;
const DEFAULT_STROKE = 2;

function paint(value: IconPaint | undefined, fallback: string, cutout: string): string {
  if (value === 'cutout') return cutout;
  if (value === 'current') return fallback;
  if (value === 'none') return 'none';
  return fallback;
}

function baseStroke(name: IconName): number {
  if (lightGlyphIcons.has(name)) return LIGHT_GLYPH_STROKE;
  if (name.startsWith('tab-')) return SOLID_STROKE;
  return DEFAULT_STROKE;
}

function shapeStrokeWidth(shape: { strokeWidth?: string }, name: IconName, scale: number): number {
  const width = shape.strokeWidth ? Number.parseFloat(shape.strokeWidth) : baseStroke(name);
  return width * scale;
}

export function Icon({ down, name, size = 'icon', tone = 'text', cutoutTone = 'page', label }: IconProps) {
  const theme = useTheme();
  const rendered = theme.size[size];
  const color = theme.color[tone];
  const cutout = theme.color[cutoutTone];
  const scale = VIEW_BOX / rendered;
  const accessibility = label ? { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel: label } : {};

  return (
    <Svg
      style={down ? { transform: [{ rotate: '90deg' }] } : undefined}
      width={rendered}
      height={rendered}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...accessibility}
    >
      {(iconShapes[name] as readonly IconShape[]).map((shape, index) => {
        const key = `${shape.kind}-${index}`;
        const common = {
          fill: paint(shape.fill ?? 'none', color, cutout),
          stroke: paint(shape.stroke, color, cutout),
          strokeWidth: shapeStrokeWidth(shape, name, scale),
        };
        if (shape.kind === 'path') return <Path key={key} {...common} d={shape.d} />;
        if (shape.kind === 'circle') {
          return <Circle key={key} {...common} cx={shape.cx} cy={shape.cy} r={shape.r} strokeDasharray={shape.dash} />;
        }
        if (shape.kind === 'rect') {
          return <Rect key={key} {...common} x={shape.x} y={shape.y} width={shape.width} height={shape.height} rx={shape.rx} />;
        }
        return <Ellipse key={key} {...common} cx={shape.cx} cy={shape.cy} rx={shape.rx} ry={shape.ry} />;
      })}
    </Svg>
  );
}

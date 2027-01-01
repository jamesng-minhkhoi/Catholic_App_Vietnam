import { useTheme } from '@/theme/use-theme';

import { Picture, type PictureSource } from './parts/picture';

export type { PictureSource };
export type AvatarSize = 'havenAvatar' | 'avatar' | 'avatarPage';

export type AvatarProps = {
  source?: PictureSource;
  size?: AvatarSize;
  label?: string;
};

export function Avatar({ source, size = 'avatar', label }: AvatarProps) {
  const theme = useTheme();
  const side = theme.size[size];
  const frame = {
    width: side,
    height: side,
    borderRadius: theme.radius.circle,
    backgroundColor: theme.color.group,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    overflow: 'hidden' as const,
  };

  return (
    <Picture
      source={source}
      label={label}
      accessible={Boolean(label)}
      frame={frame}
      fallbackIcon="church"
      fallbackSize={size === 'havenAvatar' ? 'icon' : 'iconLarge'}
      fallbackTone="textQuiet"
    />
  );
}

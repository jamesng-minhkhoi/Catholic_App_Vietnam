import { useTheme, type RadiusName } from '@/theme/use-theme';

import { Picture, type PictureSource } from './parts/picture';

export type PhotoProps = {
  source?: PictureSource;
  shape?: RadiusName;
  label: string;
};

export function Photo({ source, shape = 'photo', label }: PhotoProps) {
  const theme = useTheme();
  const frame = {
    width: '100%' as const,
    height: '100%' as const,
    borderRadius: theme.radius[shape],
    backgroundColor: theme.color.group,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    overflow: 'hidden' as const,
  };

  return (
    <Picture
      source={source}
      label={label}
      accessible
      frame={frame}
      fallbackIcon="church"
      fallbackSize="iconNoPhoto"
      fallbackTone="iconMuted"
      fadeInMs={theme.motion.slowMs}
    />
  );
}

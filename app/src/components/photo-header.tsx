import { Box } from '@/primitives/parts/box';
import type { ReactNode } from 'react';

import type { PictureSource } from '@/primitives/avatar';
import { AppText } from '@/primitives/app-text';
import { PhotoBackdrop } from '@/primitives/parts/photo-fill';
import { SoftEdge } from '@/primitives/soft-edge';

export type PhotoHeaderProps = {
  source?: PictureSource;
  label: string;
  title?: string;
  subtitle?: string;
  meta?: string;
  pulled?: boolean;
  children?: ReactNode;
};

export function PhotoHeader({
  source,
  label,
  title,
  subtitle,
  meta,
  pulled,
  children,
}: PhotoHeaderProps) {
  return (
    <PhotoBackdrop source={source} label={label}>
      <SoftEdge variant="photoWords" placement="bottom" />
      <Box padX="s20" padY={pulled ? "s32" : "s24"} gap="pairTight">
        {title ? <AppText type="title" tone="onPhoto">{title}</AppText> : null}
        {subtitle ? <AppText type="title" tone="onPhotoSecondary">{subtitle}</AppText> : null}
        {meta ? <AppText type="label" tone="onPhotoMeta">{meta}</AppText> : null}
        {children}
      </Box>
    </PhotoBackdrop>
  );
}

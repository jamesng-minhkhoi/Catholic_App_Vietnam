import { FinderPhotoHeader } from '@/primitives/parts/finder-photo-header';
import { Box } from '@/primitives/parts/box';
import { displayHeadingScale, TextScaleContext } from '@/primitives/parts/text-scale-context';
import type { ReactNode } from 'react';

import type { PictureSource } from '@/primitives/avatar';
import type { PhotoFillProps } from '@/primitives/parts/photo-fill';
import { AppText } from '@/primitives/app-text';
import { PhotoBackdrop, type PhotoOffset, type PhotoVariant } from '@/primitives/parts/photo-backdrop';
import { SoftEdge } from '@/primitives/soft-edge';

export type PhotoHeaderProps = {
  variant?: PhotoVariant;
  finder?: boolean;
  focusTitle?: boolean;
  photoDecorative?: boolean;
  focal?: PhotoFillProps['focal'];
  source?: PictureSource;
  label: string;
  title?: string;
  subtitle?: string;
  meta?: string;
  pulled?: boolean;
  scrollOffset?: PhotoOffset;
  children?: ReactNode;
};

function isDecorativePhoto(photoDecorative: boolean | undefined, title: string | undefined, label: string) {
  return photoDecorative || Boolean(title && label === title);
}

function renderPhotoHeader({
  variant,
  source,
  focal,
  label,
  title,
  subtitle,
  meta,
  scrollOffset,
  children, focusTitle, photoDecorative,
}: PhotoHeaderProps) {
  const hero = variant === 'hero';
  return (
    <PhotoBackdrop focal={focal} variant={variant} source={source} label={label} decorative={isDecorativePhoto(photoDecorative, title, label)} scrollOffset={scrollOffset} smallTitle={title}>
      {variant === 'welcome' || variant === 'day' ? null : <SoftEdge variant="photoWords" placement="bottom" />}
      <Box padX="s20" padY={hero ? undefined : 's24'} gap={hero ? 'rowAccessory' : 'pairTight'}>
        <Box gap={hero ? undefined : 'pairTight'}>
          <TextScaleContext.Provider value={displayHeadingScale}>
            {title ? <AppText type="title" tone="onPhoto" role="header" requestAccessibilityFocus={focusTitle}>{title}</AppText> : null}
            {subtitle ? <AppText type="title" tone="onPhotoSecondary">{subtitle}</AppText> : null}
          </TextScaleContext.Provider>
        </Box>
        {meta ? <AppText type="label" tone="onPhotoMeta">{meta}</AppText> : null}
        {children}
      </Box>
    </PhotoBackdrop>
  );
}

export function PhotoHeader(props: PhotoHeaderProps) {
  return props.finder && props.title ? <FinderPhotoHeader title={props.title} focusTitle={props.focusTitle}>{props.children}</FinderPhotoHeader> : renderPhotoHeader(props);
}

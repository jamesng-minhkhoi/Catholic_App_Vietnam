import { useState } from 'react';
import { Image, type ImageSource } from 'expo-image';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useReducedMotionSafe } from '@/theme/motion';
import type { ColorName } from '@/theme/use-theme';

import { Icon, type IconName, type IconSizeName } from '../icon';
import { Skeleton } from '../skeleton';
import { useSpinnerDelay } from '../spinner';

export type PictureSource = ImageSource | string | number;

export type PictureInput = {
  source?: PictureSource;
  label?: string;
  accessible: boolean;
  frame: StyleProp<ViewStyle>;
  fallbackIcon: IconName;
  fallbackSize: IconSizeName;
  fallbackTone: ColorName;
  fadeInMs?: number;
  privateLocal?: boolean;
};

export function Picture({ label, accessible, frame, ...content }: PictureInput) {
  const { source } = content;
  const key = source && typeof source === 'object'
    ? JSON.stringify([source.uri, source.cacheKey, source.blurhash, source.thumbhash])
    : JSON.stringify(source);

  return (
    <View accessible={accessible} accessibilityRole="image" accessibilityLabel={label} style={frame}>
      <PictureContent key={key} {...content} />
    </View>
  );
}

function localImageProps(privateLocal?: boolean) {
  return privateLocal ? { cachePolicy: 'none' as const, contentFit: 'contain' as const }
    : { contentFit: 'cover' as const };
}
function PictureContent({
  source,
  fallbackIcon,
  fallbackSize,
  fallbackTone,
  fadeInMs, privateLocal,
}: Omit<PictureInput, 'label' | 'accessible' | 'frame'>) {
  const reduced = useReducedMotionSafe();
  const [status, setStatus] = useState<'pending' | 'displayed' | 'failed'>('pending');
  const pending = Boolean(source && fadeInMs) && status === 'pending';
  const showSkeleton = useSpinnerDelay(pending);
  if (!source || status === 'failed') {
    if (privateLocal) return null;
    return <Icon name={fallbackIcon} size={fallbackSize} tone={fallbackTone} />;
  }

  return (
    <>
      {showSkeleton ? <Skeleton shape="fill" /> : null}
      <Image
        source={source}
        {...localImageProps(privateLocal)}
        transition={reduced ? 0 : fadeInMs}
        style={StyleSheet.absoluteFill}
        accessible={false}
        onDisplay={fadeInMs ? () => setStatus('displayed') : undefined}
        onError={() => setStatus('failed')}
      />
    </>
  );
}

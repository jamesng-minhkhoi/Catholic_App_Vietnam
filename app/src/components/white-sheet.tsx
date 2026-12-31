import type { ReactNode } from 'react';

import { PhotoOverlap } from '@/primitives/parts/photo-fill';

export type WhiteSheetProps = {
  hero?: boolean;
  children?: ReactNode;
};

export function WhiteSheet({ children, hero }: WhiteSheetProps) {
  return <PhotoOverlap hero={hero}>{children}</PhotoOverlap>;
}

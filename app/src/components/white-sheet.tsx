import type { ReactNode } from 'react';

import { PhotoOverlap } from '@/primitives/parts/photo-fill';

export type WhiteSheetProps = {
  children?: ReactNode;
};

export function WhiteSheet({ children }: WhiteSheetProps) {
  return <PhotoOverlap>{children}</PhotoOverlap>;
}

import { useEffect, useState } from 'react';
import { SpinnerFace, type SpinnerProps } from './parts/spinner-face';

import { tokens } from '@/theme/tokens.generated';

export type { SpinnerProps };

export function useSpinnerDelay(active: boolean) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!active) return undefined;
    const timer = setTimeout(() => setVisible(true), tokens.motion.spinnerDelayMs);
    return () => {
      clearTimeout(timer);
      setVisible(false);
    };
  }, [active]);

  return active && visible;
}

export function Spinner({ tone = 'text', active = true }: SpinnerProps) {
  const visible = useSpinnerDelay(active);
  return <SpinnerFace tone={tone} active={visible} />;
}

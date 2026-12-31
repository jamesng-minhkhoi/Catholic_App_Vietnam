import type { ReactNode } from 'react';

import { Stack } from '../stack';
import { useLargeText } from './use-large-text';

type LabelValueProps = {
  children: ReactNode;
  value?: ReactNode;
  accessory?: (inline: ReactNode) => ReactNode;
};

export function LabelValue({ children, value, accessory }: LabelValueProps) {
  const stacked = useLargeText();
  const inline = stacked ? null : value;
  return (
    <>
      <Stack fill gap="pairTight">
        {children}
        {stacked ? value : null}
      </Stack>
      {accessory ? accessory(inline) : inline}
    </>
  );
}

import { usePathname } from 'expo-router';

import { Empty } from '@/components/empty';

/** Stands in for a screen that is not built yet, so every link already opens its own address. */
export function NotBuiltScreen() {
  return <Empty icon="info" title={usePathname()} />;
}

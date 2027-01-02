import { useEffect, useMemo, useState } from 'react';
import { everyMinute } from './clock';

/** Current instant that updates every minute and when the app returns to the foreground. */
export function useNow(override?: Date): Date {
  const overrideMs = override ? override.getTime() : null;
  const [tickMs, setTickMs] = useState(() => Date.now());
  useEffect(() => {
    if (overrideMs !== null) return undefined;
    return everyMinute(() => setTickMs(Date.now()));
  }, [overrideMs]);
  const ms = overrideMs === null ? tickMs : overrideMs;
  return useMemo(() => new Date(ms), [ms]);
}

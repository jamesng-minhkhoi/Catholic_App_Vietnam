import { useEffect, useMemo, useState } from 'react';

import { fromIsoDate } from '../../logic/date';
import type { CalendarDate } from '../../logic/date';
import { toVietnamDate, vietnamDateIso } from '../../logic/vietnam-time';
import { vietnamMidnight } from './clock';

/** Today in Vietnam. It moves on by itself after midnight and when the app is opened again. */
export function useToday(): CalendarDate {
  const [iso, setIso] = useState(() => vietnamDateIso(new Date()));

  useEffect(() => {
    const check = () => setIso(vietnamDateIso(new Date()));
    return vietnamMidnight(check);
  }, []);

  return useMemo(() => fromIsoDate(iso) ?? toVietnamDate(new Date()), [iso]);
}

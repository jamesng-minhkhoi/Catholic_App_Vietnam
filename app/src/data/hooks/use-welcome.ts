import { useEffect, useRef, useState } from 'react';
import { onBack } from '../../services/back';
import { usePreferences } from './use-preferences';
import { dispatchGuide } from '@/primitives/parts/guide-context';

export function useWelcome() {
  const { update, failed, language, ready } = usePreferences();
  const [page, setPage] = useState(0);
  const busy = useRef(false);
  async function finish(skip: boolean) {
    if (!ready || busy.current) return;
    busy.current = true;
    try {
      const saved = await update({ welcomeSeen: true }, skip);
      if (saved && !skip) dispatchGuide({ type: 'start' });
    } finally {
      busy.current = false;
    }
  }
  const skipWelcome = () => finish(true);
  useEffect(() => onBack(() => {
    if (busy.current) return;
    if (page) setPage(page - 1);
    else void skipWelcome();
  }));
  return { page, language, failed, skipWelcome, submit: () => page === 2 ? finish(false) : setPage(page + 1) };
}

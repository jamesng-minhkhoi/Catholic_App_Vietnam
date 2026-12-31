import { useEffect } from 'react';
import { onReminderOpened } from '../../services/reminders';

export function useReminderNavigation(enabled: boolean, navigate: (target: '/' | '/hours') => void) {
  useEffect(() => {
    if (!enabled) return;
    return onReminderOpened(kind => navigate(kind === 'night_prayer' ? '/hours' : '/'));
  }, [enabled, navigate]);
}

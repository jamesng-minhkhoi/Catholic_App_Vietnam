import { useCallback, useEffect, useState } from 'react';
import { fromIsoDate, toIsoDate, weekdayIndex } from '../../logic/date';
import { nextFeast } from '../../logic/agenda';
import type { NetworkStatus } from '../../services/network';
import { useNetwork, useRepositories } from '../provider';
import { useToday } from './use-today';
import { useFeasts } from './use-feasts';
import { useSaved } from './use-saved';
import { useNextMass } from './use-next-mass';
import { useDownloadPack } from './use-downloads';
import { useDay } from './use-day';
import { picture } from './use-agenda';

function useOffline() {
  const network = useNetwork();
  const [status, setStatus] = useState<NetworkStatus>('unknown');
  useEffect(() => {
    let pending = true;
    const unsubscribe = network.subscribe(next => {
      pending = false;
      setStatus(next);
    });
    network.getStatus().then(initial => {
      if (pending) setStatus(initial);
    }, () => {
      // Keep unknown until the first event.
    });
    return () => {
      pending = false;
      unsubscribe();
    };
  }, [network]);
  return status === 'offline';
}

function useDailyRecord(iso: string) {
  const { days } = useRepositories();
  const initial = useDay(iso);
  const [state, set] = useState({ iso, data: initial.data, refreshing: false, failed: false });
  const refresh = useCallback(async () => {
    set(old => ({ iso, data: old.iso === iso ? old.data : null, refreshing: true, failed: false }));
    try {
      const data = await days.getDay(iso);
      set(old => old.iso === iso ? { iso, data: data ?? old.data, refreshing: false, failed: !data } : old);
    } catch {
      set(old => old.iso === iso ? { ...old, refreshing: false, failed: true } : old);
    }
  }, [days, iso]);
  const active = state.iso === iso;
  return {
    day: active ? state.data ?? initial.data : initial.data,
    loading: initial.status === 'loading',
    failed: active && state.failed,
    refreshing: active && state.refreshing, refresh,
  };
}

function useUpcoming(today: ReturnType<typeof useToday>) {
  const current = useFeasts(today.year);
  const next = useFeasts(today.year + 1);
  const feast = nextFeast(today, [...current.data ?? [], ...next.data ?? []]);
  const date = feast && fromIsoDate(feast.date);
  return feast && date ? feast : undefined;
}

export function todayFeastPhoto(asset?: string | null) {
  if (asset === 'feasts/hien-linh-wide.webp') return require('../../../assets/photos/approved-c4/w-epiphany.jpg') as number;
  return picture(asset);
}

export function useDaily() {
  const today = useToday();
  const iso = toIsoDate(today);
  const record = useDailyRecord(iso);
  const church = useSaved().data?.churches.find(item => !item.removedFromPack);
  const mass = useNextMass(church?.churchId ?? '');
  const pack = useDownloadPack('pack-calendar-readings');
  const updated = pack.data?.updatedOn;
  return {
    ...record, iso, civil: { ...today, weekday: weekdayIndex(today) }, church, mass, feast: useUpcoming(today), offline: useOffline(),
    savedOn: updated && fromIsoDate(updated),
    photo: picture(record.day?.heroAsset),
    meta: [record.day?.vestmentLabelVi, record.day?.lunarDateLabelVi].filter(Boolean).join(', '),
  };
}

import { useCallback } from 'react';
import { nextMass } from '../../logic/next-mass';
import type { NextMass } from '../../logic/next-mass';
import { useRepositories } from '../provider';
import { everyMinute } from './clock';
import { useLoadable } from './use-loadable';
import type { Loadable } from './use-loadable';

export function useNextMass(churchId: string, now?: Date): Loadable<NextMass> {
  const { churches } = useRepositories();
  const nowMs = now ? now.getTime() : null;
  const load = useCallback(async () => {
    if (!churchId) return null;
    const timetable = await churches.getTimetable(churchId);
    if (!timetable) return null;
    const instant = nowMs === null ? new Date() : new Date(nowMs);
    return nextMass(timetable, instant);
  }, [churches, churchId, nowMs]);
  return useLoadable(load, churchId && nowMs === null ? everyMinute : undefined);
}

import { VIETNAM_OFFSET_MINUTES } from '../../logic/vietnam-time';
import { onForeground } from '../../services/foreground';

const minute = 60_000;

function atBoundary(period: number) {
  return (refresh: () => void) => {
    let timer: ReturnType<typeof setTimeout>;
    function schedule() {
      const local = Date.now() + VIETNAM_OFFSET_MINUTES * minute;
      timer = setTimeout(tick, period - (local % period));
    }
    function tick() {
      clearTimeout(timer);
      schedule();
      refresh();
    }
    schedule();
    const stop = onForeground(tick);
    return () => {
      clearTimeout(timer);
      stop();
    };
  };
}

export const everyMinute = atBoundary(minute);
export const vietnamMidnight = atBoundary(24 * 60 * minute);

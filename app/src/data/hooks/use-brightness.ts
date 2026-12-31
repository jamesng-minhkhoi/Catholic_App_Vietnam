import { useEffect, useState } from 'react';
import { getBrightness, setBrightness } from '../../services/brightness';

export function useBrightness() {
  const [value, set] = useState<number>();
  const [failed, fail] = useState(false);
  useEffect(() => {
    let active = true;
    void getBrightness().then(result => {
      if (active) set(result);
    }, () => { if (active) fail(true); });
    return () => { active = false; };
  }, []);
  function onChange(next: number) {
    set(next);
    void setBrightness(next).then(() => fail(false), () => fail(true));
  }
  return { failed, slider: value === undefined ? null : { min: 0, max: 1, step: 0.01, value, onChange } };
}

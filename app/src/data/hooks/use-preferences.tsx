import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { defaults, sizes, type Preferences, type PreferencesRepository } from '../contracts/preferences';
import { haptic } from '../../services/haptics';

export { sizes, defaults };

function useSettings(repository: PreferencesRepository) {
  const [value, set] = useState(defaults);
  const [ready, loaded] = useState(false);
  const [failed, fail] = useState(false);
  const current = useRef(defaults);
  useEffect(() => {
    let live = true;
    void repository.load().catch(() => defaults).then(initial => {
      if (!live) return;
      current.current = initial;
      set(initial);
      loaded(true);
    });
    return () => { live = false; };
  }, [repository]);

  async function update(patch: Partial<Preferences>, skip = false) {
    const next = { ...current.current, ...patch };
    const finish = next.welcomeSeen && !current.current.welcomeSeen;
    if (!finish) {
      current.current = next;
      set(next);
    }
    try {
      await repository.save(next);
      if (finish) {
        current.current = next;
        set(next);
      }
      if (current.current === next) fail(false);
      return true;
    } catch {
      if (skip) {
        current.current = next;
        set(next);
      }
      if (finish || current.current === next) fail(true);
      return false;
    }
  }

  function resize(textStep: number) {
    if (value.textStep === textStep || textStep < sizes.min || textStep > sizes.max) return;
    void haptic('tap');
    void update({ textStep });
  }
  return { ...value, ready, failed, update, smaller: () => resize(value.textStep - sizes.step),
    larger: () => resize(value.textStep + sizes.step) };
}

const Context = createContext<ReturnType<typeof useSettings> | null>(null);

export function PreferencesProvider({ repository, children }: { repository: PreferencesRepository; children: ReactNode }) {
  const settings = useSettings(repository);
  return <Context.Provider value={settings}>{children}</Context.Provider>;
}

export function usePreferences() {
  const value = useContext(Context);
  if (!value) throw new Error('missing-preferences');
  return value;
}

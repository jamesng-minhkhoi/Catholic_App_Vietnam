import type { Storage } from '../../services/storage';
import { defaults, sizes, type Preferences, type PreferencesRepository } from '../contracts/preferences';

function allowedRate(value: unknown): value is NonNullable<Preferences['readAloudRate']> {
  return [0.75, 1, 1.25, 1.5].includes(Number(value)) && typeof value === 'number';
}

function validated(value: Partial<Preferences>): Preferences {
  const { language, theme, textStep = defaults.textStep, welcomeSeen, readAloudRate } = value;
  return {
    language: language === 'en' || language === 'fr' ? language : defaults.language,
    theme: theme === 'dark' || theme === 'light' ? theme : defaults.theme,
    textStep: Number.isInteger(textStep) && textStep >= sizes.min && textStep <= sizes.max ? textStep : defaults.textStep,
    welcomeSeen: welcomeSeen === true,
    ...(allowedRate(readAloudRate) ? { readAloudRate } : {}),
  };
}

export function preferencesRepository(storage: Storage): PreferencesRepository {
  let pending = Promise.resolve();
  return {
    settled: () => pending,
    async load() {
      try {
        const raw = await storage.getItem('preferences');
        return raw ? validated(JSON.parse(raw)) : defaults;
      } catch {
        return defaults;
      }
    },
    save(value) {
      const write = pending.then(() => storage.setItem('preferences', JSON.stringify(validated(value))));
      pending = write.catch(() => {});
      return write;
    },
  };
}

import { useLocales } from 'expo-localization';
import { en } from './en';
import { vi } from './vi';
import type { Words } from './vi';

export type Language = 'vi' | 'en';

export const languages: readonly Language[] = ['vi', 'en'];

export function languageFromLocales(locales: readonly { languageCode: string | null }[]): Language {
  const primary = locales[0]?.languageCode?.toLowerCase();
  return primary === 'vi' ? 'vi' : 'en';
}

export function wordsFor(language: Language): Words {
  return language === 'en' ? en : vi;
}

export function useWords(preferred?: Language | null): Words {
  const locales = useLocales();
  return wordsFor(preferred ?? languageFromLocales(locales));
}

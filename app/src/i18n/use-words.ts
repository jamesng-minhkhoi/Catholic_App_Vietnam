import { createContext, useContext } from 'react';
import { en } from './en';
import { fr } from './fr';
import { vi } from './vi';
import type { Words } from './vi';

export type Language = 'vi' | 'en' | 'fr';

export const languages: readonly Language[] = ['vi', 'en', 'fr'];

export function languageOptions({ common, e1 }: Words) {
  return {
    vi: { flag: e1.vietnamFlag, label: common.languageVietnamese },
    en: { flag: e1.englishFlag, label: common.languageEnglish },
    fr: { flag: e1.frenchFlag, label: common.languageFrench },
  };
}

export function wordsFor(language: Language): Words {
  if (language === 'fr') return fr;
  return language === 'en' ? en : vi;
}

export const LanguageContext = createContext<Language>('vi');

export function useWords(preferred?: Language | null): Words {
  const language = useContext(LanguageContext);
  return wordsFor(preferred ?? language);
}

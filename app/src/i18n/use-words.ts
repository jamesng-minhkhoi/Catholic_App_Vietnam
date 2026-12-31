import { createContext, useContext } from 'react';
import { en } from './en';
import { vi } from './vi';
import type { Words } from './vi';

export type Language = 'vi' | 'en';

export const languages: readonly Language[] = ['vi', 'en'];

export function wordsFor(language: Language): Words {
  return language === 'en' ? en : vi;
}

export const LanguageContext = createContext<Language>('vi');

export function useWords(preferred?: Language | null): Words {
  const language = useContext(LanguageContext);
  return wordsFor(preferred ?? language);
}

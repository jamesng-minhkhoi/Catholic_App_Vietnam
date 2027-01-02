export type Preferences = {
  readonly language: 'vi' | 'en' | 'fr';
  readonly theme: 'light' | 'dark' | 'system';
  readonly textStep: number;
  readonly welcomeSeen: boolean;
  readonly readAloudRate?: 0.75 | 1 | 1.25 | 1.5;
};

export const defaults: Preferences = { language: 'vi', theme: 'system', textStep: 0, welcomeSeen: false };
export const sizes = { min: -1, max: 1, step: 1 };

export interface PreferencesRepository {
  load(): Promise<Preferences>;
  save(value: Preferences): Promise<void>;
  settled(): Promise<void>;
}

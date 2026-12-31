export interface Storage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
  setItems(entries: [string, string][]): Promise<void>;
}

export class MemoryStorage implements Storage {
  private readonly values = new Map<string, string>();

  constructor(initial?: Readonly<Record<string, string>>) {
    if (initial) {
      for (const [key, value] of Object.entries(initial)) this.values.set(key, value);
    }
  }

  getItem(key: string): Promise<string | null> {
    return Promise.resolve(this.values.get(key) ?? null);
  }

  setItem(key: string, value: string): Promise<void> {
    this.values.set(key, value);
    return Promise.resolve();
  }

  setItems(entries: [string, string][]): Promise<void> {
    for (const [key, value] of entries) this.values.set(key, value);
    return Promise.resolve();
  }

  removeItem(key: string): Promise<void> {
    this.values.delete(key);
    return Promise.resolve();
  }
}

export function createMemoryStorage(initial?: Readonly<Record<string, string>>): Storage {
  return new MemoryStorage(initial);
}

export const phoneStorage: Storage = {
  async getItem(key) {
    return (await import('expo-sqlite/kv-store')).default.getItem(key);
  },
  async setItem(key, value) {
    return (await import('expo-sqlite/kv-store')).default.setItem(key, value);
  },
  async setItems(entries) {
    await (await import('expo-sqlite/kv-store')).default.multiSet(entries);
  },
  async removeItem(key) {
    return (await import('expo-sqlite/kv-store')).default.removeItem(key);
  },
};

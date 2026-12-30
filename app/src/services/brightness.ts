import * as Brightness from 'expo-brightness';

export async function isBrightnessAvailable(): Promise<boolean> {
  try {
    return await Brightness.isAvailableAsync();
  } catch {
    return false;
  }
}

export async function getBrightness(): Promise<number> {
  const value = await Brightness.getBrightnessAsync();
  return clampBrightness(value);
}

export async function setBrightness(value: number): Promise<void> {
  if (!(await isBrightnessAvailable())) throw new Error('brightness-unavailable');
  await Brightness.setBrightnessAsync(clampBrightness(value));
}

function clampBrightness(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

import Constants from 'expo-constants';

export function useAppVersion() {
  return Constants.expoConfig?.version;
}

import Constants from 'expo-constants';

export function useAppVersion() {
  return Constants.expoConfig?.version;
}

export function useBetaFixtureBuild() {
  return Constants.expoConfig?.extra?.betaFixtureBuild === true;
}

// Keep the native module outside the Expo Go and preview startup paths.
export const loadStore = () => import('expo-iap');

import { BackHandler } from 'react-native';

export function onBack(action: () => void) {
  const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
    action();
    return true;
  });
  return () => subscription.remove();
}

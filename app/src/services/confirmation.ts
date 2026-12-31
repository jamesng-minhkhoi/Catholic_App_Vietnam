import { Alert } from 'react-native';

export function confirmDestructive(title: string, message: string, cancel: string, action: string): Promise<boolean> {
  return new Promise(resolve => {
    Alert.alert(title, message, [
      { text: cancel, style: 'cancel', onPress: () => resolve(false) },
      { text: action, style: 'destructive', onPress: () => resolve(true) },
    ], { cancelable: true, onDismiss: () => resolve(false) });
  });
}

import { StyleSheet, View } from 'react-native';

import { useTheme, type ColorName, type TypeName } from '@/theme/use-theme';

import { AppText } from '../app-text';
import { Icon, type IconName } from '../icon';
import { Spinner } from '../spinner';

export type ButtonContentProps = {
  busy?: boolean;
  label: string;
  type: TypeName;
  tone: ColorName;
  leadingIcon?: IconName;
};

export function ButtonContent({ busy, label, type, tone, leadingIcon }: ButtonContentProps) {
  const theme = useTheme();
  if (busy) {
    return (
      <>
        <View style={styles.hiddenLabel}><AppText type={type} tone={tone} align="center">{label}</AppText></View>
        <View style={styles.spinner}><Spinner tone={tone} /></View>
      </>
    );
  }
  return (
    <View style={[styles.content, { gap: theme.gap.buttonIcon }]}>
      {leadingIcon ? <Icon name={leadingIcon} size="iconSmall" tone={tone} /> : null}
      <AppText type={type} tone={tone} align="center">{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  hiddenLabel: { opacity: 0 },
  spinner: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
});

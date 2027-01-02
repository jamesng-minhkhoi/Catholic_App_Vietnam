import { View } from 'react-native';
import { Image } from 'expo-image';
import { useTheme } from '@/theme/use-theme';
import { AppText } from '../app-text';
import { Stack } from '../stack';
import { Press } from '../press';
import { useLargeText } from './use-large-text';
import type { PictureSource } from './picture';
import layout from '../../../assets/photos/approved-c4/today-feast.json';

export function EditorialFeast({ date, name, source, label, mass, onFeast, onMass }: {
  date: string; name: string; source?: PictureSource; label: string; mass: string;
  onFeast: () => void; onMass: () => void;
}) {
  const theme = useTheme();
  const large = useLargeText();
  return <View style={{ borderTopColor: theme.color.text, borderBottomColor: theme.color.text,
    borderTopWidth: layout.topRule, borderBottomWidth: layout.bottomRule }}>
    <Press label={label} onPress={onFeast}>
      <View style={{ width: '100%', paddingVertical: layout.verticalPadding }}>
        <Stack direction="row" gap="reading" stackAtLargeText>
          {source && <Image source={source} accessible={false} contentFit="cover"
            style={{ width: large ? '100%' : `${layout.photoWidth / layout.width * 100}%`,
              aspectRatio: layout.photoWidth / layout.photoHeight }} />}
          <Stack fill justify="space-between" gap="s8">
            <AppText type="numberPage">{date}</AppText>
            <AppText type="name">{name}</AppText>
          </Stack>
        </Stack>
      </View>
    </Press>
    <View style={{ borderTopColor: theme.color.text, borderTopWidth: layout.bottomRule }}>
      <Press label={mass} onPress={onMass}>
        <View style={{ width: '100%', paddingVertical: layout.verticalPadding }}>
          <AppText type="label" tone="textQuiet">{mass}</AppText>
        </View>
      </Press>
    </View>
  </View>;
}

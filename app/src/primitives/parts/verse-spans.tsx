import { useLargeText } from '@/primitives/parts/use-large-text';
import { Pressable, StyleSheet, Text, View, type TextStyle } from 'react-native';

import { useTheme, type Theme } from '@/theme/use-theme';

import { Stack } from '../stack';

export type VerseSpan = {
  number: number;
  text: string;
  marked?: boolean;
  chosen?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
};

export type VerseSpansProps = {
  verses: readonly VerseSpan[];
  dropCap?: string;
  onPress?: (number: number) => void;
  onLongPress?: (number: number) => void;
};

function verseStyle(theme: Theme, verse: VerseSpan): TextStyle | undefined {
  const marked = verse.marked
    ? { backgroundColor: theme.color.highlight, color: theme.color.text }
    : {};
  const chosen = verse.chosen ? { textDecorationLine: 'underline' as const } : {};
  if (!verse.marked && !verse.chosen) return undefined;
  return { ...marked, ...chosen };
}

function verseHandlers(verse: VerseSpan, props: VerseSpansProps) {
  const onPress = verse.onPress ?? (props.onPress ? () => props.onPress?.(verse.number) : undefined);
  const onLongPress = verse.onLongPress ?? (props.onLongPress ? () => props.onLongPress?.(verse.number) : undefined);
  return { onPress, onLongPress, interactive: Boolean(onPress || onLongPress) };
}

function raised(number: number) {
  return Array.from(String(number), digit => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(digit)]).join('');
}

// Native text can flatten inline runs into one accessibility element.
function VerseTargets(props: VerseSpansProps) {
  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      {props.verses.map(verse => {
        const handlers = verseHandlers(verse, props);
        return (
          <Pressable
            key={verse.number}
            style={styles.target}
            accessible
            accessibilityRole={handlers.interactive ? 'button' : 'text'}
            accessibilityLabel={verse.text}
            accessibilityValue={{ text: String(verse.number) }}
            accessibilityState={{ selected: Boolean(verse.marked) }}
            onPress={handlers.onPress}
            onLongPress={handlers.onLongPress}
          />
        );
      })}
    </View>
  );
}

function paragraph(theme: Theme, props: VerseSpansProps) {
  return (
    <View>
      <VerseTargets {...props} />
      <Text
        style={{ ...theme.type.reading, color: theme.color.text }}
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {props.verses.map((verse, index) => {
          const handlers = verseHandlers(verse, props);
          return (
            <Text key={verse.number} onPress={handlers.onPress} onLongPress={handlers.onLongPress}>
              {index > 0 ? ' ' : null}
              <Text style={{ color: theme.color.textLargeGrey }}>{raised(verse.number)}{'\u202f'}</Text>
              <Text style={verseStyle(theme, verse)}>{verse.text}</Text>
            </Text>
          );
        })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({ target: { flex: 1 } });

export function VerseSpans(props: VerseSpansProps) {
  const theme = useTheme();
  const large = useLargeText();
  if (!props.dropCap) return paragraph(theme, props);

  // The number stands two reading lines tall. A shorter line would cut off its top on iOS.
  const lineHeight = Math.max(theme.type.dropCap.lineHeight, theme.type.reading.lineHeight * 2);
  const dropCapStyle: TextStyle = { ...theme.type.dropCap, lineHeight, color: theme.color.textLargeGrey };

  return (
    <Stack direction={large ? "column" : "row"} align={large ? "stretch" : "flex-start"} gap="s8">
      <Text style={dropCapStyle} allowFontScaling>{props.dropCap}</Text>
      <Stack fill={!large}>{paragraph(theme, props)}</Stack>
    </Stack>
  );
}

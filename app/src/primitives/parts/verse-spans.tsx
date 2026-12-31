import { useEffect, useState } from 'react';
import { prefix, splitVerses, type VerseRun, type VerseSpan } from './verse-split';
import { useLargeText } from '@/primitives/parts/use-large-text';
import { Pressable, StyleSheet, Text, View, useWindowDimensions, type TextProps, type TextStyle } from 'react-native';

import { useTheme, type Theme } from '@/theme/use-theme';

import { readingStyle } from '../app-text';
import { Stack } from '../stack';

export type { VerseSpan };

export type VerseSpansProps = {
  textStep?: number;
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

// Native text can flatten inline runs into one accessibility element.
function VerseTargets(props: VerseSpansProps) {
  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      {props.verses.map((verse, index) => {
        const handlers = verseHandlers(verse, props);
        return (
          <Pressable
            key={verse.number}
            style={styles.target}
            accessible
            accessibilityRole={handlers.interactive ? 'button' : 'text'}
            accessibilityLabel={verse.text}
            accessibilityValue={{ text: [index === 0 && props.dropCap, verse.marker ?? String(verse.number)].filter(Boolean).join(' ') }}
            accessibilityState={{ selected: Boolean(verse.marked) }}
            onPress={handlers.onPress}
            onLongPress={handlers.onLongPress}
          />
        );
      })}
    </View>
  );
}

function paragraph(theme: Theme, props: VerseSpansProps, runs: readonly VerseRun[], measure?: TextProps['onTextLayout']) {
  return (
      <Text onTextLayout={measure}
        style={{ ...readingStyle(theme, props.textStep), color: theme.color.text }}
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {runs.map((verse, index) => {
          const handlers = verseHandlers(verse, props);
          return (
            <Text key={verse.number} onPress={handlers.onPress} onLongPress={handlers.onLongPress}>
              {index > 0 ? ' ' : null}
              {!verse.continued && <Text style={{ color: theme.color.textLargeGrey,
                fontSize: verse.marker ? theme.type.small.fontSize : readingStyle(theme, props.textStep).fontSize }}>
                {prefix(verse.number, verse.marker)}
              </Text>}
              <Text style={verseStyle(theme, verse)}>{verse.text}</Text>
            </Text>
          );
        })}
      </Text>
  );
}

const styles = StyleSheet.create({ target: { flex: 1 }, pending: { opacity: 0 } });

function Opening({ props }: { props: VerseSpansProps }) {
  const theme = useTheme();
  const [lines, setLines] = useState<readonly { text: string }[]>();
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    if (lines) return;
    const frame = requestAnimationFrame(() => setFallback(true));
    return () => cancelAnimationFrame(frame);
  }, [lines]);
  const { head, tail } = splitVerses(props.verses, lines ?? []);
  const measure: TextProps['onTextLayout'] = event => setLines(event.nativeEvent.lines);
  const lineHeight = Math.max(theme.type.dropCap.lineHeight, readingStyle(theme, props.textStep).lineHeight * 2);
  const dropCapStyle: TextStyle = { ...theme.type.dropCap, lineHeight, color: theme.color.textLargeGrey };
  return (
    <View style={lines || fallback ? undefined : styles.pending}>
      <Stack direction="row" align="flex-start" gap="s8">
        <Text style={dropCapStyle} allowFontScaling>{props.dropCap}</Text>
        <Stack fill>
          {paragraph(theme, props, head, lines ? undefined : measure)}
        </Stack>
      </Stack>
      {tail.length > 0 && paragraph(theme, props, tail)}
    </View>
  );
}

export function VerseSpans(props: VerseSpansProps) {
  const theme = useTheme();
  const large = useLargeText();
  const { fontScale } = useWindowDimensions();
  const [width, setWidth] = useState(0);
  const key = props.dropCap && JSON.stringify([width, fontScale, props.textStep, props.dropCap, props.verses.map(v => [v.number, v.text])]);
  return (
    <View style={{ minHeight: theme.size.touchMin * props.verses.length }}
      onLayout={props.dropCap ? event => setWidth(event.nativeEvent.layout.width) : undefined}>
      <VerseTargets {...props} dropCap={large ? props.dropCap : undefined} />
      {props.dropCap && !large ? <Opening key={key} props={props} /> : paragraph(theme, props, props.verses)}
    </View>
  );
}

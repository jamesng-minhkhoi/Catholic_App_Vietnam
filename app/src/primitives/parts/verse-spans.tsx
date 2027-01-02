import { useEffect, useState } from 'react';
import { Image } from 'expo-image';
import initialGeometry from '../../../assets/photos/approved-c4/reader-initial-geometry.json';
import { prefix, splitVerses, type VerseRun, type VerseSpan } from './verse-split';
import { useLargeText } from '@/primitives/parts/use-large-text';
import { Pressable, StyleSheet, Text, View, useWindowDimensions, type TextProps, type TextStyle } from 'react-native';

import { useTheme, type Theme } from '@/theme/use-theme';
import { useScreenReaderStatus } from '@/services/accessibility-state';

import { readingStyle } from '../app-text';
import { Stack } from '../stack';

export type { VerseSpan };

export type VerseSpansProps = {
  textStep?: number;
  verses: readonly VerseSpan[];
  dropCap?: string;
  openingArt?: { initial: string; source: number };
  markedLabel?: string;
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
  const readerEnabled = useScreenReaderStatus() === true;
  return (
    <View pointerEvents={readerEnabled ? "box-none" : "none"} style={StyleSheet.absoluteFill}>
      {props.verses.map((verse, index) => {
        const handlers = verseHandlers(verse, props);
        return (
          <Pressable
            key={verse.number}
            style={styles.target}
            accessible
            accessibilityRole={handlers.interactive ? 'button' : 'text'}
            accessibilityLabel={verse.text}
            accessibilityValue={{ text: [index === 0 && props.dropCap, verse.marker ?? String(verse.number), verse.marked && props.markedLabel].filter(Boolean).join(' ') }}
            accessibilityState={{ selected: Boolean(verse.chosen) }}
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

const styles = StyleSheet.create({ target: { flex: 1 }, pending: { opacity: 0 }, openingArt: { width: initialGeometry.size[0], aspectRatio: initialGeometry.size[0] / initialGeometry.size[1] } });

function visualOpeningVerses(props: VerseSpansProps) {
  const art = props.openingArt;
  // Full original text remains in VerseTargets; only visible typography replaces N.
  return art && props.verses[0]?.text.startsWith(art.initial)
    ? [{ ...props.verses[0], continued: true, text: props.verses[0].text.slice(art.initial.length) }, ...props.verses.slice(1)]
    : props.verses;
}

function Opening({ props }: { props: VerseSpansProps }) {
  const theme = useTheme();
  const [lines, setLines] = useState<readonly { text: string }[]>();
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    if (lines) return;
    const frame = requestAnimationFrame(() => setFallback(true));
    return () => cancelAnimationFrame(frame);
  }, [lines]);
  const art = props.openingArt;
  const visual = visualOpeningVerses(props);
  const { head, tail } = splitVerses(visual, lines ?? [], art ? 3 : 2);
  const measure: TextProps['onTextLayout'] = event => setLines(event.nativeEvent.lines);
  const lineHeight = Math.max(theme.type.dropCap.lineHeight, readingStyle(theme, props.textStep).lineHeight * 2);
  const dropCapStyle: TextStyle = { ...theme.type.dropCap, lineHeight, color: theme.color.textLargeGrey };
  return (
    <View style={lines || fallback ? undefined : styles.pending}>
      <Stack direction="row" align="flex-start" gap="s8">
        {art ? <Stack direction="row" align="flex-start" gap="s4">
          <Text style={{ ...theme.type.small, color: theme.color.textLargeGrey }} accessible={false}
            importantForAccessibility="no-hide-descendants">{props.verses[0]?.number}</Text>
          <Image source={art.source} style={styles.openingArt} contentFit="contain" accessible={false} />
        </Stack> : <Text style={dropCapStyle} allowFontScaling>{props.dropCap}</Text>}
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
  const opening = props.dropCap || (props.openingArt && props.verses[0]?.text.startsWith(props.openingArt.initial));
  const key = opening ? JSON.stringify([width, fontScale, props.textStep, props.dropCap, props.openingArt?.initial, props.verses.map(v => [v.number, v.text])]) : undefined;
  return (
    <View style={{ minHeight: theme.size.touchMin * props.verses.length }}
      onLayout={opening ? event => setWidth(event.nativeEvent.layout.width) : undefined}>
      <VerseTargets {...props} dropCap={large ? props.dropCap : undefined} />
      {opening && !large ? <Opening key={key} props={props} /> : paragraph(theme, props, props.verses)}
    </View>
  );
}

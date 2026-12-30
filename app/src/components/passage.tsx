import { useState } from 'react';
import { StyleSheet, Text, View, type TextLayoutEvent } from 'react-native';

import type { Verse } from '@/data/sample';
import { font } from '@/theme';

type Ink = { text: string; quiet: string; mark: string };
type Shared = { size: number; ink: Ink; marked: ReadonlySet<number>; onMark: (n: number) => void };
type Piece = Verse & { showNumber: boolean };

// iOS takes the line height from the first character, so a line must not start with a raised number.
const START = '\u200B';
const visible = (s: string) => s.replace(/[\s\u200B\uFFFC]/g, '').length;

/** Splits verses after a number of visible characters, so a big chapter number can sit beside two lines. */
function splitVerses(verses: Verse[], count: number): [Piece[], Piece[]] {
  const head: Piece[] = [];
  const tail: Piece[] = [];
  let left = count;
  for (const v of verses) {
    if (left <= 0) { tail.push({ ...v, showNumber: true }); continue; }
    const length = visible(v.text);
    if (length <= left) { head.push({ ...v, showNumber: true }); left -= length; continue; }
    let i = 0;
    while (left > 0) { if (/\S/.test(v.text[i])) left -= 1; i += 1; }
    head.push({ n: v.n, text: v.text.slice(0, i), showNumber: true });
    tail.push({ n: v.n, text: v.text.slice(i).trimStart(), showNumber: false });
  }
  return [head, tail];
}

/** Cuts a highlighted verse at the line ends, so the colour stops with the last word of each line. */
function cutAtLineEnds(text: string, before: number, ends: number[]): string[] {
  const out: string[] = [];
  let count = before;
  let from = 0;
  for (let i = 0; i < text.length; i += 1) {
    if (/\S/.test(text[i])) count += 1;
    else if (ends.includes(count)) { out.push(text.slice(from, i), ' '); from = i + 1; }
  }
  out.push(text.slice(from));
  return out;
}

function Lines({ pieces, size, ink, marked, onMark }: Shared & { pieces: Piece[] }) {
  const [ends, setEnds] = useState<number[]>([]);
  const small = Math.max(13, Math.round(size * 0.62));
  const measure = (e: TextLayoutEvent) => {
    let total = 0;
    const next = e.nativeEvent.lines.map((l) => (total += visible(l.text)));
    if (next.join() !== ends.join()) setEnds(next);
  };
  let before = 0;
  return (
    <Text style={textStyle(size, ink)} allowFontScaling={false} onTextLayout={measure}>
      {START}
      {pieces.map((p, i) => {
        const at = before;
        before += visible(p.text);
        return (
          <Text key={`${p.n}-${p.showNumber}`}>
            {i > 0 ? ' ' : ''}
            {p.showNumber && (
              <View style={{ height: size * 1.28, marginRight: 4 }}>
                <Text allowFontScaling={false} style={{ fontFamily: font.regular, fontSize: small, lineHeight: small * 1.15, color: ink.quiet }}>{p.n}</Text>
              </View>
            )}
            <Text onLongPress={() => onMark(p.n)} suppressHighlighting>
              {marked.has(p.n)
                ? cutAtLineEnds(p.text, at, ends).map((part, k) => <Text key={k} style={part === ' ' ? undefined : { backgroundColor: ink.mark }}>{part}</Text>)
                : p.text}
            </Text>
          </Text>
        );
      })}
    </Text>
  );
}

const lineOf = (size: number) => Math.round((size * 35) / 21);
const textStyle = (size: number, ink: Ink) => ({ fontFamily: font.regular, fontSize: size, lineHeight: lineOf(size), color: ink.text });

export function Passage({ verses, chapter, ...shared }: Shared & { verses: Verse[]; chapter?: number }) {
  const { size, ink, onMark, marked } = shared;
  const [numberWidth, setNumberWidth] = useState(0);
  const [beside, setBeside] = useState<{ key: string; count: number } | null>(null);

  const all: Piece[] = verses.map((v) => ({ ...v, showNumber: true }));
  const spoken = {
    accessible: true,
    accessibilityLabel: verses.map((v) => `Câu ${v.n}. ${v.text}`).join(' '),
    accessibilityActions: verses.map((v) => ({ name: String(v.n), label: `${marked.has(v.n) ? 'Bỏ tô' : 'Tô sáng'} câu ${v.n}` })),
    onAccessibilityAction: (e: { nativeEvent: { actionName: string } }) => onMark(Number(e.nativeEvent.actionName)),
  };

  if (chapter === undefined) return <View style={styles.block} {...spoken}><Lines pieces={all} {...shared} /></View>;

  const key = `${size}-${numberWidth}`;
  const ready = beside?.key === key;
  const [head, tail] = splitVerses(verses, ready ? beside.count : 0);
  const line = lineOf(size);
  const big = (size * 68) / 21;

  return (
    <View style={styles.block} {...spoken}>
      <View style={{ flexDirection: 'row' }}>
        <Text
          onLayout={(e) => setNumberWidth(Math.round(e.nativeEvent.layout.width))}
          allowFontScaling={false}
          style={{ fontFamily: font.regular, fontSize: big, lineHeight: line * 2, letterSpacing: -0.04 * big, color: ink.quiet, marginRight: 12, transform: [{ translateY: (size * 8) / 21 }] }}>
          {chapter}
        </Text>
        <View style={{ flex: 1, height: line * 2 }}>
          {ready ? <Lines pieces={head} {...shared} /> : numberWidth > 0 && (
            <Text
              key={key}
              style={[textStyle(size, ink), styles.measure]}
              allowFontScaling={false}
              onTextLayout={(e) => setBeside({ key, count: e.nativeEvent.lines.slice(0, 2).reduce((n, l) => n + visible(l.text), 0) })}>
              {START}
              {all.map((p, i) => (
                <Text key={p.n}>{i > 0 ? ' ' : ''}<View style={{ width: Math.max(13, size * 0.62) * 1.1 + 4, height: 4 }} />{p.text}</Text>
              ))}
            </Text>
          )}
        </View>
      </View>
      {ready && tail.length > 0 && <Lines pieces={tail} {...shared} />}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { marginTop: 18 },
  measure: { position: 'absolute', left: 0, right: 0, top: 0, opacity: 0 },
});

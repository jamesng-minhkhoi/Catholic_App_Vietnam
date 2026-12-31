import { Text, type TextStyle } from 'react-native';

import { useTheme, type ColorName, type TypeName } from '@/theme/use-theme';

type MatchTerm = string | readonly string[] | undefined;

export type MarkedTextProps = {
  text: string;
  query?: MatchTerm;
  type?: TypeName;
  tone?: ColorName;
  align?: 'left' | 'center' | 'right' | 'auto';
  lines?: number;
  label?: string;
};

type Segment = { text: string; marked: boolean };

function foldChar(char: string): string {
  return char
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

function folded(text: string): { value: string; map: number[] } {
  let value = '';
  const map: number[] = [];
  let offset = 0;
  for (const char of text) {
    const base = foldChar(char);
    for (const part of base) {
      value += part;
      map.push(offset);
    }
    offset += char.length;
  }
  map.push(text.length);
  return { value, map };
}

function termsFrom(term: MatchTerm): string[] {
  if (!term) return [];
  const list = typeof term === 'string' ? [term] : term;
  return list.map((item) => folded(item).value.trim()).filter(Boolean);
}

function findRanges(text: string, terms: string[]): [number, number][] {
  if (!terms.length) return [];
  const source = folded(text);
  const ranges: [number, number][] = [];
  for (const term of terms) {
    let index = source.value.indexOf(term);
    while (index !== -1) {
      const start = source.map[index];
      const end = source.map[index + term.length];
      ranges.push([start, end]);
      index = source.value.indexOf(term, index + term.length);
    }
  }
  return ranges;
}

function mergeRanges(ranges: [number, number][]): [number, number][] {
  const sorted = [...ranges].sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const range of sorted) {
    const last = merged[merged.length - 1];
    if (last && range[0] <= last[1]) {
      last[1] = Math.max(last[1], range[1]);
    } else {
      merged.push([range[0], range[1]]);
    }
  }
  return merged;
}

function segmentsFor(text: string, ranges: [number, number][]): Segment[] {
  const segments: Segment[] = [];
  let cursor = 0;
  for (const [start, end] of ranges) {
    if (start > cursor) segments.push({ text: text.slice(cursor, start), marked: false });
    segments.push({ text: text.slice(start, end), marked: true });
    cursor = end;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), marked: false });
  return segments;
}

export function MarkedText({
  text,
  query,
  type = 'body',
  tone = 'text',
  align,
  lines,
  label,
}: MarkedTextProps) {
  const theme = useTheme();
  const style: TextStyle = {
    ...theme.type[type],
    color: theme.color[tone],
    textAlign: align,
  };
  const terms = termsFrom(query);
  const ranges = mergeRanges(findRanges(text, terms));
  const markedStyle: TextStyle = {
    backgroundColor: theme.color.highlight,
    color: theme.color.text,
  };

  if (!ranges.length) {
    return (
      <Text
        style={style}
        numberOfLines={lines}
        accessibilityLabel={label}
        allowFontScaling
      >
        {text}
      </Text>
    );
  }

  return (
    <Text
      style={style}
      numberOfLines={lines}
      accessibilityLabel={label}
      allowFontScaling
    >
      {segmentsFor(text, ranges).map((segment, index) => (
        <Text key={index} style={segment.marked ? markedStyle : undefined}>
          {segment.text}
        </Text>
      ))}
    </Text>
  );
}

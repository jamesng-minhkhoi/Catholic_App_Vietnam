export type VerseSpan = {
  number: number;
  marker?: string;
  text: string;
  marked?: boolean;
  chosen?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
};

export type VerseRun = VerseSpan & { continued?: boolean };

export function prefix(number: number, marker?: string) {
  if (marker) return marker + '\u202f';
  return Array.from(String(number), digit => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(digit)]).join('') + '\u202f';
}

// Native line strings may omit the space at a soft wrap.
function boundary(source: string, lines: readonly { text: string }[]) {
  let offset = 0;
  for (const line of lines.slice(0, 2)) {
    if (!line.text) return null;
    if (!source.startsWith(line.text, offset)) {
      offset += source.slice(offset).match(/^\s*/)?.[0].length ?? 0;
    }
    if (!source.startsWith(line.text, offset)) return null;
    offset += line.text.length;
  }
  return offset;
}

export function splitVerses(verses: readonly VerseSpan[], lines: readonly { text: string }[]) {
  const whole = { head: verses, tail: [] };
  if (lines.length <= 2) return whole;
  const source = verses.map(v => prefix(v.number, v.marker) + v.text).join(' ');
  const end = boundary(source, lines);
  if (!end) return whole;
  const head: VerseRun[] = [];
  const tail: VerseRun[] = [];
  let offset = 0;
  for (const verse of verses) {
    offset += prefix(verse.number, verse.marker).length;
    const cut = end - offset;
    if (cut <= 0) tail.push(verse);
    else if (cut >= verse.text.length) head.push(verse);
    else {
      head.push({ ...verse, text: verse.text.slice(0, cut).trimEnd() });
      const rest = verse.text.slice(cut).trimStart();
      if (rest) tail.push({ ...verse, text: rest, continued: true });
    }
    offset += verse.text.length + 1;
  }
  return { head, tail };
}

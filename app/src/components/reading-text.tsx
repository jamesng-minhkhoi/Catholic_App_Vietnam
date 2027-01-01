import { PreviewReading } from '@/primitives/parts/welcome-demo';
import { VerseSpans, type VerseSpan } from '@/primitives/parts/verse-spans';
import { AppText } from '@/primitives/app-text';
import { Stack } from '@/primitives/stack';

export type ReadingVerse = VerseSpan & { startsParagraph?: boolean };

export type ReadingTextProps = {
  preview?: 'normal' | 'large';
  textStep?: number;
  heading?: string;
  reference?: string;
  dropCap?: string;
  verses: readonly ReadingVerse[];
  missingText?: string;
  onChoose?: (number: number) => void;
  onMark?: (number: number) => void;
};

function paragraphsOf(verses: readonly ReadingVerse[]) {
  const paragraphs: ReadingVerse[][] = [];
  for (const verse of verses) {
    const current = paragraphs[paragraphs.length - 1];
    if (!current || verse.startsParagraph) paragraphs.push([verse]);
    else current.push(verse);
  }
  return paragraphs;
}

export function ReadingText(props: ReadingTextProps) {
  if (props.preview) return <PreviewReading large={props.preview === 'large'} text={props.verses[0].text} />;
  return (
    <Stack direction="column" gap="reading">
      {props.heading || props.reference ? (
        <Stack>
          {props.heading ? <AppText type="title" role="header">{props.heading}</AppText> : null}
          {props.reference ? <AppText type="title" tone="textLargeGrey">{props.reference}</AppText> : null}
        </Stack>
      ) : null}
      {props.verses.length ? null : (
        <AppText type="reading" textStep={props.textStep} tone="textQuiet">{props.missingText}</AppText>
      )}
      {paragraphsOf(props.verses).map((verses, index) => (
        <VerseSpans textStep={props.textStep} key={verses[0]?.number} verses={verses} dropCap={index === 0 ? props.dropCap : undefined}
          onPress={props.onChoose} onLongPress={props.onMark} />
      ))}
    </Stack>
  );
}

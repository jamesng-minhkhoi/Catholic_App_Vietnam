import { Fragment, type ReactNode } from 'react';
import { ReaderArt, type ReaderIllustration } from '@/primitives/parts/reader-art';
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
  openingArt?: { initial: string; source: number };
  illustrations?: readonly ReaderIllustration[];
  verses: readonly ReadingVerse[];
  missingText?: string;
  markedLabel?: string;
  onChoose?: (number: number) => void;
  onMark?: (number: number) => void;
  afterHeading?: ReactNode;
  speakingIndex?: number;
};

function paragraphsOf(verses: readonly ReadingVerse[], illustrations?: readonly ReaderIllustration[]) {
  const paragraphs: ReadingVerse[][] = [];
  for (const verse of verses) {
    const current = paragraphs[paragraphs.length - 1];
    if (!current || verse.startsParagraph || illustrations?.some(art => art.afterVerse === current.at(-1)?.number)) paragraphs.push([verse]);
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
      {props.afterHeading}
      {props.verses.length ? null : (
        <AppText type="reading" textStep={props.textStep} tone="textQuiet">{props.missingText}</AppText>
      )}
      {paragraphsOf(props.speakingIndex === undefined ? props.verses : props.verses.map((verse, i) => ({ ...verse, chosen: i === props.speakingIndex || verse.chosen })), props.illustrations).map((verses, index) => (
        <Fragment key={verses[0]?.number}>
          <VerseSpans textStep={props.textStep} verses={verses} dropCap={index === 0 ? props.dropCap : undefined}
            openingArt={index === 0 ? props.openingArt : undefined} markedLabel={props.markedLabel} onPress={props.onChoose} onLongPress={props.onMark} />
          {props.illustrations?.filter(art => art.afterVerse === verses.at(-1)?.number).map(art => <ReaderArt key={art.afterVerse} {...art} />)}
        </Fragment>
      ))}
    </Stack>
  );
}

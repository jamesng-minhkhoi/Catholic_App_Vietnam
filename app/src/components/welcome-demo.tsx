import type { Words } from '@/i18n/vi';
import { MonthGrid } from './month-grid';
import { TimelineRow } from './timeline-row';
import { ReadingText } from './reading-text';
import { TextSizeStepper } from './text-size-stepper';
import { ResultRow } from './result-row';
import { SearchField } from '@/primitives/search-field';
import { Illustration, ReaderPanel, Reveal, useDemo } from '@/primitives/parts/welcome-demo';

function calendar({ e1, common, datePicker }: Words, selected: boolean) {
  const days = [28, 29, 30, 31, 1, 2, 3].map((day, i) => ({
    key: String(day), day, label: String(day), chosen: selected && day === 1, otherMonth: i < 4,
  }));
  const label = [e1.sample, common.timelineAria(4, 1, 1, false), 2027, e1.feast, e1.vestment].join(', ');
  return (
    <Illustration label={label}>
      <MonthGrid preview monthLabel={common.monthTitle(1)} yearLabel={String(2027)}
        weekdays={days.map((_, i) => common.weekdayShort(i))} weeks={[days]}
        previousLabel={datePicker.previousMonth} nextLabel={datePicker.nextMonth} onChooseDay={() => {}} />
      <Reveal shown={selected}>
        <TimelineRow preview weekday={common.weekdayShort(4)} day={1} label={label}
          title={e1.feast} subtitle={e1.vestment} thumb={require('../../assets/photos/me-thien-chua-wide.webp')} />
      </Reveal>
    </Illustration>
  );
}

function churches({ common, e1 }: Words, shown: boolean) {
  const rows = [
    { name: e1.parishA, address: e1.addressA, time: '17:30', photo: require('../../assets/photos/feast-mary-square.webp') },
    { name: e1.parishB, address: e1.addressB, time: '18:00' },
  ];
  const label = [e1.sample, e1.query, ...rows.flatMap(r => [r.name, r.address, common.nextMass, r.time])].join(', ');
  return (
    <Illustration label={label} list>
      <SearchField variant="preview" value={shown ? e1.query : ''} editable={false}
        placeholder="" clearLabel={common.close} onChangeText={() => {}} />
      {rows.map((row, i) => (
        <Reveal key={row.time} shown={shown} row={i}>
          <ResultRow preview {...row} timeLabel={common.nextMass} divider={!i} soonest={!i} />
        </Reveal>
      ))}
    </Illustration>
  );
}

export function WelcomeDemo({ page, words }: { page: number; words: Words }) {
  const { shown, pressed, resize } = useDemo();
  const { e1, textSize } = words;
  if (page === 0) return calendar(words, shown);
  if (page === 2) return churches(words, shown);
  return (
    <ReaderPanel label={e1.illustration} title={textSize.title}
      reading={<ReadingText preview={shown ? 'large' : 'normal'} verses={[{ number: 1, text: e1.prayer }]} />}>
      <TextSizeStepper preview={pressed ? 'pressed' : 'rest'} glyph={e1.glyph}
        smallerLabel={e1.smaller} largerLabel={e1.larger} smallerDisabled={!shown} largerDisabled={shown}
        onSmaller={() => resize(false)} onLarger={() => resize(true)} />
    </ReaderPanel>
  );
}

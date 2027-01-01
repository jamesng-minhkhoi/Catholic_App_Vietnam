import type { Words } from '@/i18n/vi';
import { MonthGrid } from './month-grid';
import { TimelineRow, type TimelineRowProps } from './timeline-row';
import { ReadingText } from './reading-text';
import { TextSizeStepper } from './text-size-stepper';
import { ResultRow } from './result-row';
import { SearchField } from '@/primitives/search-field';
import { AppText } from '@/primitives/app-text';
import { Icon } from '@/primitives/icon';
import { Stack } from '@/primitives/stack';
import { Box } from '@/primitives/parts/box';
import { Reveal, useDemo } from '@/primitives/parts/welcome-demo';
import { WelcomeDeviceNav, WelcomeRegion, WelcomeScene } from '@/primitives/parts/welcome-scene';
import { useTheme } from '@/theme/use-theme';

const weeks = [[28,29,30,31,1,2,3],[4,5,6,7,8,9,10],[11,12,13,14,15,16,17],[18,19,20,21,22,23,24],[25,26,27,28,29,30,31]];
function calendar({ e1, common, datePicker }: Words, shown: boolean, vestmentVariant: TimelineRowProps['vestmentVariant']) {
  const grid = weeks.map((week, w) => week.map((day, i) => ({ key: `${w}-${i}`, day, label: String(day),
    chosen: shown && w === 0 && day === 2, otherMonth: w === 0 && i < 4 })));
  const label = [e1.sample, common.timelineAria(5, 2, 1, false), 2027, e1.feast, e1.vestment].join(', ');
  return <WelcomeScene page={0} shown={shown} label={label}
    phoneContent={<MonthGrid preview monthLabel={common.monthTitle(1)} yearLabel={String(2027)}
      weekdays={weeks[0].map((_, i) => common.weekdayShort(i))} weeks={grid}
      previousLabel={datePicker.previousMonth} nextLabel={datePicker.nextMonth} onChooseDay={() => {}} />}
    card={<TimelineRow weekday={common.weekdayShort(5)} day={2} today last label={label}
      title={e1.feast} subtitle={e1.vestment} vestmentVariant={vestmentVariant} chevron />} />;
}
function churches({ common, e1, churchDetail, churches }: Words, shown: boolean) {
  const rows = [e1.parishA, e1.parishB, e1.parishC, e1.parishD].map((name, i) => ({ name, address: i ? e1.addressB : e1.addressA }));
  const label = [e1.sample, e1.query, ...rows.flatMap(r => [r.name, r.address, churchDetail.unverifiedTimes])].join(', ');
  return <WelcomeScene page={2} shown={shown} label={label}
    phoneContent={<Stack gap="s8" padX="s16">
      <WelcomeDeviceNav icons={['chevron-left']} />
      <SearchField variant="preview" value={shown ? e1.query : ''} editable={false} placeholder="" clearLabel={common.close} onChangeText={() => {}} />
      <WelcomeRegion text={churches.chooseProvince} />
      {rows.slice(1).map((row, i) => <Reveal key={row.name} shown={shown} row={i}>
        <ResultRow preview {...row} noTimeLabel={churchDetail.unverifiedTimes} divider />
      </Reveal>)}
    </Stack>} card={<ResultRow preview {...rows[0]} noTimeLabel={churchDetail.unverifiedTimes} />} />;
}
export function WelcomeDemo({ page, words }: { page: number; words: Words }) {
  const { shown, pressed, resize } = useDemo();
  const { e1, textSize } = words;
  const { dark, haven } = useTheme();
  if (page === 0) return calendar(words, shown, haven.sampleVestment);
  if (page === 2) return churches(words, shown);
  return <WelcomeScene page={1} shown phoneLabel={[e1.sample, e1.illustration, e1.prayer, e1.prayer2].join(', ')}
    phoneContent={<Stack gap="s8" padX="s16">
      <WelcomeDeviceNav icons={['chevron-left', 'text-size', 'bookmark']} />
      <AppText type="small" tone="textQuiet">{e1.illustration}</AppText>
      <ReadingText preview={shown ? 'large' : 'normal'} verses={[{ number: 1, text: `${e1.prayer} ${e1.prayer2}` }]} />
    </Stack>}
    card={<Stack gap="s12" padY="s12">
      <Stack direction="row" justify="space-between" align="center"><AppText type="label">{textSize.title}</AppText>
        <Box width="factChip" height="factChip" radius="circle" background="group" align="center" justify="center"><Icon name="close" size="iconFactChip" /></Box>
      </Stack>
      <TextSizeStepper preview={pressed ? 'pressed' : 'rest'} variant={dark ? 'dark' : 'light'} glyph={e1.glyph}
        smallerLabel={e1.smaller} largerLabel={e1.larger} smallerDisabled={!shown} largerDisabled={shown}
        onSmaller={() => resize(false)} onLarger={() => resize(true)} />
    </Stack>} />;
}

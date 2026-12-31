import { useEffect, useReducer } from 'react';
import { router, useLocalSearchParams, useIsFocused, useNavigation } from 'expo-router';
import { useAgenda, picture } from '@/data/hooks/use-agenda';
import { useWords } from '@/i18n/use-words';
import { MonthGrid } from '@/components/month-grid';
import { TimelineRow, type TimelineRowProps } from '@/components/timeline-row';
import { FeastCard } from '@/components/feast-card';
import { MonthBreak } from '@/components/month-break';
import { AppText } from '@/primitives/app-text';
import { Stack } from '@/primitives/stack';
import { PageFrame } from '@/primitives/page-frame';
import { Press } from '@/primitives/press';
import { ScrollList } from '@/primitives/scroll-list';
import { Spinner } from '@/primitives/spinner';

type Day = ReturnType<typeof useAgenda>['rows'][number];

function useCalendar() {
  const agenda = useAgenda();
  const { common } = useWords();
  const navigation = useNavigation<{ addListener(event: 'tabPress', listener: () => void): () => void }>();
  const focused = useIsFocused();
  const [revision, rewind] = useReducer(value => !value, false);
  const { reset } = agenda;
  useEffect(() => {
    if (focused) return navigation.addListener('tabPress', () => { reset(); rewind(); });
  }, [focused, navigation, reset]);
  const weeks = agenda.weeks.map(week => week.map(cell => cell && ({
    ...cell, label: common.dayAria(cell.day, cell.month, cell.today, cell.greatFeast),
  })));
  function select(key: string) {
    agenda.select(key);
    rewind();
  }
  return { ...agenda, weeks, select, revision };
}

type DayColor = NonNullable<NonNullable<Day['record']>['vestmentColor']>;
const vestmentVariants: Record<DayColor, TimelineRowProps['vestmentVariant']> = {
  white: 'outlined', red: 'words', green: 'words', purple: 'words', rose: 'words', black: 'words',
};

function daySubtitle(record: Day['record']) {
  const subtitle = record?.subtitleVi ?? undefined;
  const vestment = record?.vestmentLabelVi;
  if (!vestment?.trim()) return { subtitle };
  const included = subtitle?.toLowerCase().includes(vestment.toLowerCase());
  return {
    subtitle: included ? subtitle : [subtitle, vestment].filter(Boolean).join(', '),
    vestmentVariant: record?.vestmentColor ? vestmentVariants[record.vestmentColor] : undefined,
  };
}

function rowInfo(item: Day, words: ReturnType<typeof useWords>) {
  const { common, calendar } = words;
  const date = common.timelineAria(item.weekday, item.day, item.month, item.today);
  const title = item.record?.titleVi ?? undefined;
  const { subtitle, vestmentVariant } = daySubtitle(item.record);
  const label = [date, title ?? calendar.noDayData, subtitle].filter(Boolean).join(', ');
  return {
    label, title, subtitle, vestmentVariant, day: item.day, weekday: common.weekdayShort(item.weekday),
    today: item.today, chevron: item.today, thumb: item.today ? picture(item.record?.thumbAsset) : undefined,
    missingText: calendar.noDayData,
  };
}

export default function CalendarScreen() {
  const words = useWords();
  const { invalidDay } = useLocalSearchParams<{ invalidDay?: string }>();
  const { common, calendar, datePicker } = words;
  const grid = useCalendar();
  const { date, rows } = grid;
  return (
    <PageFrame variant="calendar">
      {invalidDay && <AppText>{words.day.dayNotFound}</AppText>}
      <Stack padX="s16">
        <MonthGrid monthLabel={common.monthTitle(date.month)} yearLabel={String(date.year)}
          pickLabel={datePicker.chooseDate} onPick={() => router.push('/pick-date')}
          weekdays={grid.weekdays.map(common.weekdayShort)} weeks={grid.weeks} onChooseDay={grid.select}
          previousLabel={datePicker.previousMonth} nextLabel={datePicker.nextMonth}
          onPrevious={grid.previous} onNext={grid.next} folded={grid.folded} onToggleFold={grid.toggle}
          foldLabel={grid.folded ? calendar.expandCalendar : calendar.foldCalendar} />
      </Stack>
      {grid.loading ? <Spinner /> : (
        <ScrollList variant="timeline" data={rows} key={String(grid.revision) + grid.key}
          renderItem={item => {
            const info = rowInfo(item, words);
            const open = () => router.push({ pathname: '/readings/[date]', params: { date: item.key } });
            return (
              <>
                {item.monthBreak &&
                  <MonthBreak title={common.monthYear(common.monthTitle(item.month), item.year)} />}
                {item.greatFeast && info.title ? (
                  <Press label={info.label} onPress={open}>
                    <TimelineRow {...info}>
                      <FeastCard title={info.title} subtitle={info.subtitle} vestmentVariant={info.vestmentVariant}
                        label={info.label} source={picture(item.record?.wideAsset)} />
                    </TimelineRow>
                  </Press>
                ) : <TimelineRow {...info} onPress={open} last={item === grid.last} />}
              </>
            );
          }} />
      )}
    </PageFrame>
  );
}

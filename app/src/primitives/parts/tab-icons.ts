// Picture files need a fixed path each, so the 31 calendar days are listed out.
import type { TabBarIcon } from '../tab-bar';

const calendarDays: readonly TabBarIcon[] = [
  { default: require('../../../assets/tabs/cal-1.png'), selected: require('../../../assets/tabs/cal-1-on.png') },
  { default: require('../../../assets/tabs/cal-2.png'), selected: require('../../../assets/tabs/cal-2-on.png') },
  { default: require('../../../assets/tabs/cal-3.png'), selected: require('../../../assets/tabs/cal-3-on.png') },
  { default: require('../../../assets/tabs/cal-4.png'), selected: require('../../../assets/tabs/cal-4-on.png') },
  { default: require('../../../assets/tabs/cal-5.png'), selected: require('../../../assets/tabs/cal-5-on.png') },
  { default: require('../../../assets/tabs/cal-6.png'), selected: require('../../../assets/tabs/cal-6-on.png') },
  { default: require('../../../assets/tabs/cal-7.png'), selected: require('../../../assets/tabs/cal-7-on.png') },
  { default: require('../../../assets/tabs/cal-8.png'), selected: require('../../../assets/tabs/cal-8-on.png') },
  { default: require('../../../assets/tabs/cal-9.png'), selected: require('../../../assets/tabs/cal-9-on.png') },
  { default: require('../../../assets/tabs/cal-10.png'), selected: require('../../../assets/tabs/cal-10-on.png') },
  { default: require('../../../assets/tabs/cal-11.png'), selected: require('../../../assets/tabs/cal-11-on.png') },
  { default: require('../../../assets/tabs/cal-12.png'), selected: require('../../../assets/tabs/cal-12-on.png') },
  { default: require('../../../assets/tabs/cal-13.png'), selected: require('../../../assets/tabs/cal-13-on.png') },
  { default: require('../../../assets/tabs/cal-14.png'), selected: require('../../../assets/tabs/cal-14-on.png') },
  { default: require('../../../assets/tabs/cal-15.png'), selected: require('../../../assets/tabs/cal-15-on.png') },
  { default: require('../../../assets/tabs/cal-16.png'), selected: require('../../../assets/tabs/cal-16-on.png') },
  { default: require('../../../assets/tabs/cal-17.png'), selected: require('../../../assets/tabs/cal-17-on.png') },
  { default: require('../../../assets/tabs/cal-18.png'), selected: require('../../../assets/tabs/cal-18-on.png') },
  { default: require('../../../assets/tabs/cal-19.png'), selected: require('../../../assets/tabs/cal-19-on.png') },
  { default: require('../../../assets/tabs/cal-20.png'), selected: require('../../../assets/tabs/cal-20-on.png') },
  { default: require('../../../assets/tabs/cal-21.png'), selected: require('../../../assets/tabs/cal-21-on.png') },
  { default: require('../../../assets/tabs/cal-22.png'), selected: require('../../../assets/tabs/cal-22-on.png') },
  { default: require('../../../assets/tabs/cal-23.png'), selected: require('../../../assets/tabs/cal-23-on.png') },
  { default: require('../../../assets/tabs/cal-24.png'), selected: require('../../../assets/tabs/cal-24-on.png') },
  { default: require('../../../assets/tabs/cal-25.png'), selected: require('../../../assets/tabs/cal-25-on.png') },
  { default: require('../../../assets/tabs/cal-26.png'), selected: require('../../../assets/tabs/cal-26-on.png') },
  { default: require('../../../assets/tabs/cal-27.png'), selected: require('../../../assets/tabs/cal-27-on.png') },
  { default: require('../../../assets/tabs/cal-28.png'), selected: require('../../../assets/tabs/cal-28-on.png') },
  { default: require('../../../assets/tabs/cal-29.png'), selected: require('../../../assets/tabs/cal-29-on.png') },
  { default: require('../../../assets/tabs/cal-30.png'), selected: require('../../../assets/tabs/cal-30-on.png') },
  { default: require('../../../assets/tabs/cal-31.png'), selected: require('../../../assets/tabs/cal-31-on.png') },
];

export const tabIcons = {
  today: { default: require('../../../assets/tabs/today.png'), selected: require('../../../assets/tabs/today-on.png') },
  bible: { default: require('../../../assets/tabs/bible.png'), selected: require('../../../assets/tabs/bible-on.png') },
  churches: { default: require('../../../assets/tabs/churches.png'), selected: require('../../../assets/tabs/churches-on.png') },
  more: { default: require('../../../assets/tabs/more.png'), selected: require('../../../assets/tabs/more-on.png') },
} satisfies Record<string, TabBarIcon>;

const firstDay: TabBarIcon = { default: require('../../../assets/tabs/cal-1.png'), selected: require('../../../assets/tabs/cal-1-on.png') };

/** The calendar tab shows today's number. */
export function calendarTabIcon(day: number): TabBarIcon {
  return calendarDays[day - 1] ?? firstDay;
}

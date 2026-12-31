import { useToday } from '@/data/provider';
import { useWords } from '@/i18n/use-words';
import { calendarTabIcon, tabIcons } from '@/primitives/parts/tab-icons';
import { TabBar } from '@/primitives/tab-bar';

export default function TabsLayout() {
  const { tabs } = useWords();
  const { day } = useToday();

  return (
    <TabBar
      items={[
        { name: 'index', label: tabs.today, icon: tabIcons.today },
        { name: 'calendar', label: tabs.calendar, icon: calendarTabIcon(day) },
        { name: 'bible', label: tabs.bible, icon: tabIcons.bible },
        { name: 'churches', label: tabs.churches, icon: tabIcons.churches },
        { name: 'more', label: tabs.more, icon: tabIcons.more },
      ]}
    />
  );
}

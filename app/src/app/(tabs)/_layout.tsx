import { useToday } from '@/data/provider';
import { useWords } from '@/i18n/use-words';
import { calendarTabIcon, tabIcons } from '@/primitives/parts/tab-icons';
import { TabBar } from '@/primitives/tab-bar';
import { useGuideFlow } from '@/primitives/parts/use-guide-flow';

export default function TabsLayout() {
  const { tabs } = useWords();
  const { day } = useToday();
  const flow = useGuideFlow();
  function tabPressed(name: string) {
    const targets: Partial<Record<number, readonly string[]>> = { 1: ['index'], 5: ['index', 'calendar'], 6: ['calendar', 'churches'], 7: ['churches'] };
    const allowed = targets[flow.step];
    if (allowed && !allowed.includes(name)) flow.dismiss();
  }

  return (
    <TabBar onTabPress={tabPressed}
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

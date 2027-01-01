import { router, useIsFocused } from 'expo-router';
import { useGuideTabFocus } from '@/primitives/guide-coach';
import { useWords } from '@/i18n/use-words';
import { Row } from '@/components/row';
import { Group } from '@/primitives/group';
import { PageFrame } from '@/primitives/page-frame';
import { Stack } from '@/primitives/stack';
import { AppText } from '@/primitives/app-text';
import { SectionHeading } from '@/primitives/section-heading';
import { ScrollList } from '@/primitives/scroll-list';

export default function MoreScreen() {
  useGuideTabFocus('/more', useIsFocused());
  const { more, support } = useWords();
  return <PageFrame>
    <ScrollList variant="reading" data={[more.title]} renderItem={title => <Stack gap="s20">
      <AppText type="title" role="header">{title}</AppText>
      <SectionHeading title={more.pray} />
      <Group>
        <Row label={more.prayerList} icon="book-open" divider onPress={() => router.push('/prayers')} />
        <Row label={more.hours} icon="clock" onPress={() => router.push('/hours')} />
      </Group>
      <SectionHeading title={more.yours} />
      <Group>
        <Row label={more.saved} icon="bookmark" divider onPress={() => router.push('/saved')} />
        <Row label={more.settings} icon="settings" onPress={() => router.push('/settings')} />
      </Group>
      <Group>
        <Row label={more.sources} icon="info" divider onPress={() => router.push('/sources')} />
        <Row label={more.feedback} icon="feedback" onPress={() => router.push('/feedback')} />
      </Group>
      <Group>
        <Row label={support.title} onPress={() => router.push('/support')} />
      </Group>
    </Stack>} />
  </PageFrame>;
}

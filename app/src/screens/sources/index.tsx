import { router } from 'expo-router';
import { useSources } from '@/data/hooks/use-sources';
import { useWords } from '@/i18n/use-words';
import { TopBar } from '@/components/top-bar';
import { Row } from '@/components/row';
import { Group } from '@/primitives/group';
import { PageFrame } from '@/primitives/page-frame';
import { Stack } from '@/primitives/stack';
import { ScrollList } from '@/primitives/scroll-list';
import { AppText } from '@/primitives/app-text';
import { SectionHeading } from '@/primitives/section-heading';
import { Spinner } from '@/primitives/spinner';
import { Empty } from '@/components/empty';

export default function SourcesScreen() {
  const { common, sources, source } = useWords();
  const result = useSources();
  const back = () => router.canGoBack() ? router.back() : router.replace('/more');
  const sections = [
    { key: 'content', title: sources.contentGroup },
    { key: 'media_and_type', title: sources.mediaGroup },
  ];
  return <PageFrame>
    <TopBar insetByParent backLabel={common.back} onBack={back} />
    <AppText type="title" role="header">{sources.shortTitle}</AppText>
    {result.status === 'loading' ? <Spinner /> : !result.data ? <Empty icon="info" title={source.sourceNotFound} /> :
      <ScrollList variant="reading" data={sections} bottomInset="none" renderItem={section => <Stack gap="s8" padY="s12">
        <SectionHeading title={section.title} />
        <Group>{result.data?.items.filter(item => item.group === section.key).map(item => <Row key={item.id}
          label={item.titleVi} value={item.editionVi} spokenLabel={`${item.titleVi}, ${item.editionVi}, ${item.rightsStatusVi}`} divider onPress={() => router.push({ pathname: '/source/[id]', params: { id: item.id } })} />)}</Group>
      </Stack>} footer={<Stack gap="s12" padY="s16">
        <AppText tone="textQuiet">{result.data.independenceNoticeVi}</AppText>
        <Row label={sources.reportIssue} icon="feedback" onPress={() => router.push('/feedback')} />
      </Stack>} />}
  </PageFrame>;
}

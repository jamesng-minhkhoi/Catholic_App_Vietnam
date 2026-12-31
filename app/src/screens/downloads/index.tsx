import { router } from 'expo-router';
import { useWords } from '@/i18n/use-words';
import { TopBar } from '@/components/top-bar';
import { Empty } from '@/components/empty';
import { PageFrame } from '@/primitives/page-frame';
import { Stack } from '@/primitives/stack';
import { AppText } from '@/primitives/app-text';

export default function DownloadsScreen() {
  const { common, downloads } = useWords();
  const back = () => router.canGoBack() ? router.back() : router.replace('/settings');
  return <PageFrame><TopBar insetByParent backLabel={common.back} onBack={back} />
    <Stack gap="s20"><AppText type="title" role="header">{downloads.title}</AppText>
      <Empty icon="download" title={common.unlicensedText} actionLabel={common.openSource} onAction={() => router.push('/sources')} />
    </Stack>
  </PageFrame>;
}

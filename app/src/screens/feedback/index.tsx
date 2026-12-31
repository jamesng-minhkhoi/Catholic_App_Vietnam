import { router } from 'expo-router';
import { useWords } from '@/i18n/use-words';
import { TopBar } from '@/components/top-bar';
import { Empty } from '@/components/empty';
import { AppText } from '@/primitives/app-text';
import { PageFrame } from '@/primitives/page-frame';
import { Stack } from '@/primitives/stack';

export default function FeedbackScreen() {
  const { common, feedback, more } = useWords();
  const back = () => router.canGoBack() ? router.back() : router.replace('/more');
  return <PageFrame><TopBar insetByParent backLabel={common.back} onBack={back} />
    <Stack gap="s20"><AppText type="title" role="header">{feedback.title}</AppText>
      <Empty icon="feedback" title={more.unavailable} detail={feedback.sendFailed} />
    </Stack>
  </PageFrame>;
}

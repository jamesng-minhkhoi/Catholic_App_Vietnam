import { router } from 'expo-router';
import { useWords } from '@/i18n/use-words';
import { SheetHeader } from '@/components/sheet-header';
import { Empty } from '@/components/empty';
import { Sheet } from '@/primitives/sheet';
import { Stack } from '@/primitives/stack';

export default function ReportTimeScreen() {
  const { common, reportTime, more } = useWords();
  return <Sheet size="tall" material="solid"><Stack gap="s20">
    <SheetHeader title={common.reportWrongTime} closeLabel={common.close} onClose={router.back} />
    <Empty icon="info" title={more.unavailable} detail={reportTime.sendFailed} />
  </Stack></Sheet>;
}

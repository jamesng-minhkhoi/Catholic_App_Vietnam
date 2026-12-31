import { router } from 'expo-router';
import { useWords } from '@/i18n/use-words';
import { usePreferences } from '@/data/hooks/use-preferences';
import { usePickDate } from '@/data/hooks/use-pick-date';
import { SheetHeader } from '@/components/sheet-header';
import { Row } from '@/components/row';
import { ActionPair } from '@/components/action-pair';
import { Sheet } from '@/primitives/sheet';
import { Stack } from '@/primitives/stack';
import { DateWheel } from '@/primitives/date-wheel';

export default function PickDate() {
  const { date, value, onChange, confirm, reset } = usePickDate();
  const { language } = usePreferences();
  const { common, datePicker, feastSearch } = useWords();
  return (
    <Sheet size="short" material="solid">
      <Stack gap="s12">
        <SheetHeader title={datePicker.chooseDate} closeLabel={common.close} onClose={router.back} />
        <DateWheel value={value} label={datePicker.chooseDate} locale={language} onChange={onChange} />
        <Row icon="search" label={feastSearch.title} onPress={() => router.replace({ pathname: '/feasts', params: { year: String(date.year) } })} />
        <ActionPair secondaryLabel={datePicker.today} mainLabel={datePicker.viewDate(date.day, date.month)}
          onSecondaryPress={() => { reset(); router.back(); }} onMainPress={() => { confirm(); router.back(); }} />
      </Stack>
    </Sheet>
  );
}

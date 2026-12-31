import { router, useLocalSearchParams } from 'expo-router';
import { useSourcePage } from '@/data/hooks/use-sources';
import { useWords } from '@/i18n/use-words';
import { SheetHeader } from '@/components/sheet-header';
import { Row } from '@/components/row';
import { Group } from '@/primitives/group';
import { Button } from '@/primitives/button';
import { AppText } from '@/primitives/app-text';
import { Sheet } from '@/primitives/sheet';
import { Stack } from '@/primitives/stack';
import { Spinner } from '@/primitives/spinner';

export default function Source() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, status, open, error, url } = useSourcePage(id);
  const { source, common } = useWords();
  const rows = data ? [
    { label: source.translation, value: data.editionVi },
    { label: source.rightsholder, value: data.rightsholderVi },
    { label: source.usageRights, value: data.rightsStatusVi },
    { label: source.lastChecked, value: data.lastCheckedLabelVi },
  ].filter(row => row.value) : [];
  return (
    <Sheet size="short" material="glass">
      <Stack gap="s20">
        <SheetHeader title={common.sourceText} closeLabel={common.close} onClose={router.back} />
        {data ? <>
          <Stack gap="s8">
            <AppText type="label">{data.referenceLabelVi ?? data.titleVi}</AppText>
            <Group variant="glass">
              {rows.map(row => <Row key={row.label} variant="value" {...row} onGlass divider={row !== rows.at(-1)} />)}
            </Group>
            {data.statementVi && <AppText type="label">{data.statementVi}</AppText>}
          </Stack>
          <Button fullWidth label={common.openSource} variant="second" leadingIcon="open-link"
            disabled={!url} unavailableReason={source.noSourceLink} onPress={open} />
          {error && <AppText>{error === 'needNetwork' ? source.needNetwork : common.actionFailed}</AppText>}
        </> : status === 'loading' ? <Spinner /> : <AppText>{source.sourceNotFound}</AppText>}
      </Stack>
    </Sheet>
  );
}

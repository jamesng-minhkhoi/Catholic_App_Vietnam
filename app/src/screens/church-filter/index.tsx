import { useLayoutEffect } from 'react';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { Sheet } from '@/primitives/sheet';
import { Stack } from '@/primitives/stack';
import { SheetHeader } from '@/components/sheet-header';
import { useChurchFilterSheet, type FilterSheetPage } from '@/data/hooks/use-church-filter-sheet';
import { buildFilterPageOptions, filterSheetTitle, sheetChrome } from '@/data/hooks/church-filter-options-ui';
import { useWords } from '@/i18n/use-words';
import { OptionListPage } from './option-list-page';
import { PlacePage } from './place-page';
import { RootPage } from './root-page';

const FILTER_SHEET_SMALL_DETENT = 0.69;

function parseInitialPage(raw?: string): FilterSheetPage {
  return raw === 'place' || raw === 'diocese' ? raw : 'root';
}

export default function ChurchFilterScreen() {
  const { page: initialParam } = useLocalSearchParams<{ page?: string }>();
  const navigation = useNavigation();
  const { common, churches } = useWords();
  const initialPage = parseInitialPage(initialParam);
  const sheet = useChurchFilterSheet(initialPage);
  const { draft, setDraft, page, setPage } = sheet;
  const chrome = sheetChrome(page, initialPage, common.close, common.back, churches.clearAll);
  useLayoutEffect(() => {
    navigation.setOptions({ sheetAllowedDetents: chrome.isRoot ? [FILTER_SHEET_SMALL_DETENT, 1] : [1] });
  }, [chrome.isRoot, navigation]);
  const onApply = async () => { await sheet.applyDraft(); router.back(); };
  const options = buildFilterPageOptions(page, { draft, dioceses: sheet.dioceses, languages: sheet.languages, kinds: sheet.kinds, words: churches, setDraft });

  return (
    <Sheet size="tall" material="solid" compactTop>
      <Stack fill gap="s8">
        <SheetHeader leadIcon={chrome.leadIcon} title={filterSheetTitle(page, churches)}
          closeLabel={chrome.closeLabel} onClose={chrome.isRoot ? router.back : () => setPage(chrome.backTarget)}
          rightActionLabel={chrome.rightActionLabel} onRightAction={chrome.isRoot ? sheet.resetDraft : undefined} />
        {chrome.isRoot && <RootPage sheet={sheet} onApply={onApply} />}
        {chrome.isPlace && <PlacePage sheet={sheet} />}
        {chrome.isOptionList && <OptionListPage pageKey={page} options={options} />}
      </Stack>
    </Sheet>
  );
}

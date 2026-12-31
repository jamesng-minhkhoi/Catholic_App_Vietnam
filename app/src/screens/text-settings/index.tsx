import { router } from 'expo-router';
import { sizes, usePreferences } from '@/data/hooks/use-preferences';
import { useBrightness } from '@/data/hooks/use-brightness';
import { useWords } from '@/i18n/use-words';
import { SheetHeader } from '@/components/sheet-header';
import { ThemePicker } from '@/components/theme-picker';
import { TextSizeStepper } from '@/components/text-size-stepper';
import { Sheet } from '@/primitives/sheet';
import { Stack } from '@/primitives/stack';
import { Slider } from '@/primitives/slider';
import { Icon } from '@/primitives/icon';
import { usePageMode } from '@/primitives/page-frame';
import { AppText } from '@/primitives/app-text';
import { GuideCoach } from '@/primitives/guide-coach';
import { useGuideFlow } from '@/primitives/parts/use-guide-flow';

export default function TextSettings() {
  const { common, textSize, e1, settings, guide } = useWords();
  const flow = useGuideFlow();
  const prefs = usePreferences();
  const mode = usePageMode();
  const { failed, slider } = useBrightness();
  return (
    <Sheet size="short" material="glass" showHandle={false}>
      <Stack gap="s12">
        <GuideCoach scene="text-settings" words={guide} doneLabel={common.done} />
        <SheetHeader variant="glass" title={textSize.title} closeLabel={common.close} onClose={() => { if (flow.step === 3) flow.dismiss(); router.back(); }} />
        <TextSizeStepper variant={mode} glyph={e1.glyph} smallerLabel={common.fontSmaller} largerLabel={common.fontLarger}
          smallerDisabled={prefs.textStep === sizes.min} largerDisabled={prefs.textStep === sizes.max && flow.step !== 3}
          onSmaller={prefs.smaller} onLarger={() => { prefs.larger(); if (flow.step === 3) { flow.complete('larger'); router.back(); } }} />
        {slider && <Stack direction="row" align="center" gap="item">
          <Icon name="moon" />
          <Stack fill><Slider {...slider} label={textSize.brightness} /></Stack>
          <Icon name="sun" />
        </Stack>}
        {failed && <AppText>{textSize.brightnessError}</AppText>}
        <ThemePicker glyph={e1.previewGlyph} lightLabel={textSize.light} darkLabel={textSize.dark}
          value={mode} onChange={theme => prefs.update({ theme })} />
        {prefs.failed && <AppText>{settings.saveError}</AppText>}
      </Stack>
    </Sheet>
  );
}

import { useWelcome } from '@/data/hooks/use-welcome';
import { sizes } from '@/data/hooks/use-preferences';
import { languageOptions, languages, useWords } from '@/i18n/use-words';
import { FontPreviewCard } from '@/components/font-preview-card';
import { PhotoHeader } from '@/components/photo-header';
import { TopBar } from '@/components/top-bar';
import { WhiteSheet } from '@/components/white-sheet';
import { Row } from '@/components/row';
import { Group } from '@/primitives/group';
import { PageFrame } from '@/primitives/page-frame';
import { ScrollList } from '@/primitives/scroll-list';
import { Button } from '@/primitives/button';
import { Stack } from '@/primitives/stack';
import { AppText } from '@/primitives/app-text';

export default function Welcome() {
  const form = useWelcome();
  const words = useWords(form.language);
  const options = languageOptions(words);
  const { e1 } = words;
  return (
    <PageFrame variant="edgeToEdge" lightStatus
      photoBar={<TopBar skipLabel={e1.skipWelcome} onSkip={form.skipWelcome} />}
      footer={<Button fullWidth label={e1.continue} onPress={form.submit} />}>
      <ScrollList variant="photo" bottomInset="none" data={[form]} renderItem={(_, __, offset) => (
        <>
          <PhotoHeader variant="welcome" focal={form.focal} source={form.photo} label={e1.chooseAndRead} scrollOffset={offset} />
          <WhiteSheet>
            <Stack gap="s16">
              <Stack padX="s4">
                <AppText role="header" type="name">{e1.chooseAndRead}</AppText>
                <AppText type="name" tone="textLargeGrey">{e1.noAccount}</AppText>
              </Stack>
              <Stack gap="item">
                <Group>
                  {languages.map((code, index) => (
                    <Row key={code} variant="choice" {...options[code]} divider={index < languages.length - 1}
                      chosen={form.language === code} onPress={() => form.choose(code)} />
                  ))}
                </Group>
                {form.language === 'fr' && <AppText tone="textQuiet">{words.language.note}</AppText>}
                <FontPreviewCard {...sizes} value={form.textStep} textStep={form.textStep} onChange={form.resize}
                  sliderLabel={e1.fontSize} sample={e1.preview} smallGlyph={e1.glyph} largeGlyph={e1.glyph} />
                {form.failed && <AppText>{e1.saveError}</AppText>}
              </Stack>
            </Stack>
          </WhiteSheet>
        </>
      )} />
    </PageFrame>
  );
}

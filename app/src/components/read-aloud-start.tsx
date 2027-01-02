import { AppText } from '@/primitives/app-text';
import { Button } from '@/primitives/button';
import { GlassSurface } from '@/primitives/glass-surface';
import { Stack } from '@/primitives/stack';
import type { Words } from '@/i18n/vi';

type Copy = Words['readAloud'];
export type ReadAloudUI = {
  isIos: boolean; permitted: boolean; textAvailable: boolean; rightsLoading: boolean; active: boolean;
  state: { phase: 'idle' | 'loading' | 'playing' | 'paused' | 'failed' | 'noVoice'; index: number; reason?: string };
  rate: number; count: number; unitLabel: string;
  start(index?: number): void; pause(): void; resume(): void; stop(): void; dismissNoVoice(): void; openVoiceSettings(): void; cycleRate(): void;
};

export function ReadAloudStart({ session, words }: { session: ReadAloudUI; words: Copy }) {
  if (!session.textAvailable || session.rightsLoading || session.active) return null;
  if (!session.permitted) return <AppText type="label" tone="textQuiet">{words.unavailable}</AppText>;
  return <Stack gap="s8">
    <Button label={words.start} variant="main" leadingIcon="speaker" onPress={() => session.start()} />
    {session.state.phase === 'noVoice' && <GlassSurface variant="panel">
      <Stack gap="s8" pad="s16">
        <AppText type="section" role="header" tone="textOnGlass">{words.noVoice}</AppText>
        <AppText type="body" tone="textOnGlass">{session.isIos ? words.voiceInstructionsIos : words.voiceInstructionsAndroid}</AppText>
        {session.isIos ? <Button label={words.understood} onPress={session.dismissNoVoice} /> : <Stack direction="row" stackAtLargeText gap="s8"><Stack fill><Button label={words.later} variant="second" onPress={session.dismissNoVoice} /></Stack><Stack fill><Button label={words.downloadVoice} onPress={session.openVoiceSettings} /></Stack></Stack>}
      </Stack>
    </GlassSurface>}
  </Stack>;
}

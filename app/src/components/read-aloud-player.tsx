import { AppText } from '@/primitives/app-text';
import { Button } from '@/primitives/button';
import { GlassSurface } from '@/primitives/glass-surface';
import { Stack } from '@/primitives/stack';
import { RoundButton } from '@/primitives/round-button';
import { useLargeText } from '@/primitives/parts/use-large-text';
import type { Words } from '@/i18n/vi';
import type { ReadAloudUI } from './read-aloud-start';

type Copy = Words['readAloud'];
function playerSubtitle(session: ReadAloudUI, words: Copy) {
  if (session.state.phase === 'failed') return words.voiceFailed;
  if (['headphones', 'audio-route'].includes(session.state.reason ?? '')) return words.headphones;
  if (session.state.reason) return words.interrupted;
  if (session.state.phase === 'loading') return words.waiting;
  return words.progress(session.state.index + 1, session.count);
}
function playerLabel(playing: boolean, failed: boolean, words: Copy) {
  if (playing) return words.pause;
  return failed ? words.retry : words.resume;
}
function renderPlayerButtons(session: ReadAloudUI, words: Copy, large: boolean) {
  const playing = ['playing', 'loading'].includes(session.state.phase);
  const toggle = <Button label={playerLabel(playing, session.state.phase === 'failed', words)}
    leadingIcon={playing ? 'pause' : 'play'} onPress={playing ? session.pause : session.resume} />;
  if (large) return <Stack gap="s8">
    {toggle}<Button variant="second" label={words.stop} leadingIcon="stop" onPress={session.stop} />
    <Button variant="second" label={words.rate(session.rate)} onPress={session.cycleRate} />
  </Stack>;
  return <Stack direction="row" align="center" gap="s8">
    <RoundButton label={words.stop} icon="stop" onPress={session.stop} />
    <Stack fill>{toggle}</Stack>
    <RoundButton label={words.rate(session.rate)} icon="clock" glyph={words.rateVisible(session.rate)} onPress={session.cycleRate} />
  </Stack>;
}
export function ReadAloudPlayer({ session, words }: { session: ReadAloudUI; words: Copy }) {
  const large = useLargeText();
  if (!session.active) return null;
  return <GlassSurface variant="panel">
    <Stack gap="s8" pad="s12">
      <Stack direction="row" stackAtLargeText align="center" justify="space-between">
        <AppText type="section" tone="textOnGlass">{session.unitLabel}</AppText>
        <AppText type="label" tone="textQuietOnGlass">{playerSubtitle(session, words)}</AppText>
      </Stack>
      {renderPlayerButtons(session, words, large)}
    </Stack>
  </GlassSurface>;
}

import { useEffect } from 'react';
import { AccessibilityInfo } from 'react-native';
import { AppText } from './app-text';
import { Button } from './button';
import { GlassSurface } from './glass-surface';
import { GuideProgress } from './guide-progress';
import { RoundButton } from './round-button';
import { Stack } from './stack';
import { useLargeText } from './parts/use-large-text';
import { ThemeScope } from '@/theme/use-theme';
import { usePageMode } from './page-frame';

export type GuidePanelProps = {
  current: number;
  headline: string;
  action: string;
  location?: string;
  progressLabel: string;
  valueLabel: string;
  closeLabel: string;
  doneLabel: string;
  onClose: () => void;
  done?: boolean;
  embedded?: boolean;
};

export function GuidePanel(props: GuidePanelProps) {
  const large = useLargeText();
  const mode = usePageMode();
  const { headline } = props;
  useEffect(() => { AccessibilityInfo.announceForAccessibility(headline); }, [headline]);
  const ring = <GuideProgress current={props.current} label={props.progressLabel} valueLabel={props.valueLabel} done={props.done} />;
  const close = <RoundButton icon="close" label={props.closeLabel} onPress={props.onClose} variant={mode === 'dark' ? 'onBlack' : 'light'} />;
  const copy = <Stack gap="s4" fill={!large}>
    <AppText type="section" tone="textOnGlass" role="header">{headline}</AppText>
    <AppText type="body" tone="textOnGlass">{props.action}</AppText>
    {props.location ? <AppText type="label" tone="textQuietOnGlass">{props.location}</AppText> : null}
  </Stack>;
  const content = <Stack pad="s16" gap="s12">
      {large ? <>
        <Stack direction="row" align="center" justify="space-between">{ring}{close}</Stack>{copy}
      </> : <Stack direction="row" align="center" gap="s12">{ring}{copy}{close}</Stack>}
      {props.done ? <ThemeScope mode="light"><Button label={props.doneLabel} fullWidth onPress={props.onClose} /></ThemeScope> : null}
    </Stack>;
  return props.embedded ? content : <GlassSurface variant="panel">{content}</GlassSurface>;
}

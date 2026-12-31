import { useEffect, type ReactNode } from 'react';
import { AccessibilityInfo, ScrollView } from 'react-native';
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
  maxHeight?: number;
};

function withSurface(content: ReactNode, finish: ReactNode, props: GuidePanelProps, large: boolean) {
  if (props.embedded) return content;
  const scroll = props.maxHeight ? <ScrollView bounces={false} style={{ maxHeight: props.maxHeight }} keyboardShouldPersistTaps="handled">{content}</ScrollView> : content;
  return <GlassSurface variant="panel" readableTint={large}>{scroll}{large && finish ? <Stack padX="s16" padY="s12">{finish}</Stack> : null}</GlassSurface>;
}

export function GuidePanel(props: GuidePanelProps) {
  const large = useLargeText();
  const mode = usePageMode();
  const { headline } = props;
  useEffect(() => { AccessibilityInfo.announceForAccessibility(headline); }, [headline]);
  const ring = <GuideProgress current={props.current} label={props.progressLabel} valueLabel={props.valueLabel} done={props.done} />;
  const close = <RoundButton icon="close" label={props.closeLabel} onPress={props.onClose} variant={mode === 'dark' ? 'onBlack' : 'light'} />;
  const copy = <Stack gap="s4" fill={!large}>
    {large ? null : <AppText type="section" tone="textOnGlass" role="header">{headline}</AppText>}
    <AppText type="body" tone="textOnGlass">{props.action}</AppText>
    {props.location && (!large || props.current !== 1) ? <AppText type="label" tone="textQuietOnGlass">{props.location}</AppText> : null}
  </Stack>;
  const finish = props.done ? <ThemeScope mode="light"><Button label={props.doneLabel} fullWidth onPress={props.onClose} /></ThemeScope> : null;
  const content = <Stack pad="s16" gap="s12">
      {large ? <>
        <Stack direction="row" align="center" justify="space-between">{ring}{close}</Stack>{copy}
      </> : <Stack direction="row" align="center" gap="s12">{ring}{copy}{close}</Stack>}
      {large ? null : finish}
    </Stack>;
  return withSurface(content, finish, props, large);
}

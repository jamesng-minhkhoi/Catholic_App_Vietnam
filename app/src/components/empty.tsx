import { AppText } from '@/primitives/app-text';
import { Button, type ButtonVariant } from '@/primitives/button';
import { Icon, type IconName } from '@/primitives/icon';
import { Box } from '@/primitives/parts/box';
import { Stack } from '@/primitives/stack';

export type EmptyProps = {
  icon: IconName;
  title: string;
  detail?: string;
  actionLabel?: string;
  onAction?: () => void;
  actionVariant?: ButtonVariant;
  secondaryLabel?: string;
  onSecondary?: () => void;
  secondaryFirst?: boolean;
  layout?: 'default' | 'centered';
};

function emptyConfig(layout: EmptyProps['layout']) {
  if (layout === 'centered') {
    return {
      centered: true,
      align: 'center' as const,
      textAlign: 'center' as const,
      textGap: 'rowAccessory' as const,
      titleType: 'section' as const,
      detailType: 'body' as const,
      fullWidth: false,
    };
  }
  return {
    centered: false,
    align: 'stretch' as const,
    textAlign: undefined,
    textGap: 'pairTight' as const,
    titleType: 'name' as const,
    detailType: 'name' as const,
    fullWidth: true,
  };
}

function renderActions(props: EmptyProps, fullWidth: boolean) {
  const { secondaryFirst, secondaryLabel, onSecondary, actionLabel, actionVariant = 'main', onAction } = props;
  const secondary = secondaryLabel ? <Button label={secondaryLabel} variant="text" fullWidth={fullWidth} onPress={onSecondary} /> : null;
  const primary = actionLabel ? <Button label={actionLabel} variant={actionVariant} fullWidth={fullWidth} onPress={onAction} /> : null;
  return secondaryFirst ? <>{secondary}{primary}</> : <>{primary}{secondary}</>;
}

export function Empty(props: EmptyProps) {
  const cfg = emptyConfig(props.layout);
  return (
    <Stack gap="s20" align={cfg.align}>
      <Box width="emptyCircle" height="emptyCircle" radius="circle" background="group" align="center" justify="center">
        <Icon name={props.icon} size="iconEmpty" tone="textLargeGrey" />
      </Box>
      <Stack gap={cfg.textGap} align={cfg.align}>
        <AppText type={cfg.titleType} tone="text" role="header" align={cfg.textAlign}>{props.title}</AppText>
        {props.detail ? (
          <Box maxWidth={cfg.centered ? 'feastCardWidth' : undefined}>
            <AppText type={cfg.detailType} tone="textQuiet" align={cfg.textAlign}>{props.detail}</AppText>
          </Box>
        ) : null}
      </Stack>
      <Stack gap="groupTight" direction={cfg.centered ? 'row' : 'column'} justify={cfg.centered ? 'center' : undefined} wrap={cfg.centered}>
        {renderActions(props, cfg.fullWidth)}
      </Stack>
    </Stack>
  );
}

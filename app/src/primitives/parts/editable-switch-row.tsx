import { AppText } from '../app-text';
import { Switch } from '../switch';
import { Stack } from '../stack';
import { Box } from './box';
import { RaisedSurface } from './raised-surface';
import { spoken } from './spoken';
import { useTappable } from './use-tappable';
import { useTheme } from '@/theme/use-theme';

type EditableSwitchRowProps = {
  label: string;
  detail?: string;
  switchValue?: boolean;
  disabled?: boolean;
  divider?: boolean;
  onPress: () => void;
  onSwitchChange?: (value: boolean) => void;
};

export function EditableSwitchRow(props: EditableSwitchRowProps) {
  const theme = useTheme();
  const tap = useTappable({ label: spoken(props.label, props.detail), disabled: props.disabled, onPress: props.onPress });
  return <Box direction="row" align="center" gap="row" minHeight="rowTallMin" border={props.divider ? 'divider' : 'none'}>
    <Box fill>
      <RaisedSurface radius={0} animated={tap.animatedStyle} focusOutline={tap.focusStyle}
        pressableProps={tap.pressableProps} pressableStyle={{ minHeight: theme.size.touchMin, paddingVertical: theme.space.s8, justifyContent: 'center' }}>
        <Stack gap="pairTight"><AppText>{props.label}</AppText>
          {props.detail && <AppText type="label" tone="textQuiet">{props.detail}</AppText>}
        </Stack>
      </RaisedSurface>
    </Box>
    <Box minHeight="touchMin" justify="center">
      <Switch value={Boolean(props.switchValue)} label={props.label} disabled={props.disabled}
        onValueChange={value => props.onSwitchChange?.(value)} />
    </Box>
  </Box>;
}

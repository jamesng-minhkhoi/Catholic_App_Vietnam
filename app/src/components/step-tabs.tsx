import { useLargeText } from '@/primitives/parts/use-large-text';
import { SideScroll } from '@/primitives/parts/side-scroll';
import { AppText } from '@/primitives/app-text';
import { Press } from '@/primitives/press';
import { Box } from '@/primitives/parts/box';
import { Stack } from '@/primitives/stack';
import { ThemeScope } from '@/theme/use-theme';

export type StepTab = {
  key: string;
  label: string;
};

export type StepTabsProps = {
  tabs: readonly StepTab[];
  activeKey: string;
  onSelect?: (key: string) => void;
};

export function StepTabs({ tabs, activeKey, onSelect }: StepTabsProps) {
  const large = useLargeText();
  const items = tabs.map((tab) => {
    const active = tab.key === activeKey;
    return (
      <Press
        key={tab.key}
        label={tab.label}
        role="tab"
        selected={active}
        onPress={() => onSelect?.(tab.key)}
        fill={!large}
      >
        <Box fill={!large} direction="column" align="stretch" justify="space-between" minHeight="touchMin">
          <Box fill={!large} align="center" justify="center">
            <AppText type="chip" tone={active ? 'text' : 'textQuiet'} align="center">
              {tab.label}
            </AppText>
          </Box>
          <Box
            height="stepTabIndicator"
            background={active ? 'text' : undefined}
          />
        </Box>
      </Press>
    );
  });
  return (
    <ThemeScope mode="dark">
      {large ? <SideScroll fade>{items}</SideScroll> : <Stack direction="row" align="stretch">{items}</Stack>}
    </ThemeScope>
  );
}

import { useState } from 'react';
import { TabIndicator, type TabBounds } from '@/primitives/parts/tab-indicator';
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
  mode?: 'dark' | 'light';
};

export function StepTabs({ tabs, activeKey, onSelect, mode = 'dark' }: StepTabsProps) {
  const large = useLargeText();
  const [positions, setPositions] = useState<Record<string, TabBounds>>({});
  const bounds = positions[activeKey];
  const items = tabs.map((tab) => {
    const active = tab.key === activeKey;
    return (
      <Press
        key={tab.key}
        onBounds={rect => setPositions(previous => ({ ...previous, [tab.key]: rect }))}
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
          <Box height="stepTabIndicator" />
        </Box>
      </Press>
    );
  });
  const line = bounds && <TabIndicator bounds={bounds} />;
  return (
    <ThemeScope mode={mode}>
      {large ? <SideScroll fade>{items}{line}</SideScroll> : <Stack direction="row" align="stretch">{items}{line}</Stack>}
    </ThemeScope>
  );
}

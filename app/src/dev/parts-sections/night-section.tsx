import { StepBar } from '@/components/step-bar';
import { StepTabs } from '@/components/step-tabs';
import { NightPrayerFooter } from '@/components/night-prayer-footer';
import { SectionHeading } from '@/primitives/section-heading';
import { Stack } from '@/primitives/stack';
import { Box } from '@/primitives/parts/box';
import { ThemeScope } from '@/theme/use-theme';

const tabs = ['Mở đầu', 'Xét mình', 'Thánh vịnh', 'Phó dâng'].map(label => ({ key: label, label }));

export function NightSection() {
  return (
    <Stack gap="s12">
      <SectionHeading title="Night" />
      <ThemeScope mode="dark">
        <Box background="page" gap="s32" padY="s20">
          <StepBar count={4} current={0} label="1 trên 4" />
          <StepTabs tabs={tabs} activeKey="Mở đầu" onSelect={() => {}} />
          <NightPrayerFooter stepTitle="Mở đầu" stepCounter="1 trên 4" total={4} current={1}
            nextLabel="Tiếp" onNext={() => {}} />
        </Box>
      </ThemeScope>
    </Stack>
  );
}

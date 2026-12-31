import { useState } from 'react';

import { AppText } from '@/primitives/app-text';
import { ProgressBar } from '@/primitives/progress-bar';
import { RadioMark } from '@/primitives/radio-mark';
import { SectionHeading } from '@/primitives/section-heading';
import { Skeleton } from '@/primitives/skeleton';
import { Slider } from '@/primitives/slider';
import { Spinner } from '@/primitives/spinner';
import { Stack } from '@/primitives/stack';
import { Switch } from '@/primitives/switch';
import { TodayMark } from '@/primitives/today-mark';
import { vi } from '@/i18n/vi';

function Toggles() {
  const [on, setOn] = useState(true);
  const [off, setOff] = useState(false);
  const radio = ['unchecked', 'checked', 'done'] as const;
  return (
    <Stack gap="s16">
      <Switch value={on} onValueChange={setOn} label={vi.textSize.dark} />
      <Switch value={off} onValueChange={setOff} label={vi.textSize.light} />
      <Stack direction="row" gap="s16" align="center">
        {radio.map((state) => (
          <Stack key={state} direction="row" gap="s4" align="center">
            <RadioMark checked={state === 'checked'} done={state === 'done'} label={state} />
            <AppText type="label">{state}</AppText>
          </Stack>
        ))}
      </Stack>
      <Stack direction="row" gap="s12" align="center">
        <TodayMark day="31" label={vi.common.todayWithDate(31, 12)} />
        <AppText type="label">{vi.common.todayWithDate(31, 12)}</AppText>
      </Stack>
    </Stack>
  );
}

function Indicators() {
  const [slider, setSlider] = useState(0.5);
  return (
    <Stack gap="s16">
      <ProgressBar value={50} label="ProgressBar" />
      <Slider
        value={slider}
        min={0}
        max={1}
        step={0.05}
        onChange={setSlider}
        label={vi.textSize.brightness}
        valueLabel={`${Math.round(slider * 100)}%`}
      />
      <Stack direction="row" gap="s12" align="center">
        <Spinner />
        <Spinner tone="textQuiet" />
        <AppText type="label">Spinner</AppText>
      </Stack>
      <Skeleton shape="photo" />
      <Skeleton shape="group" />
      <Skeleton shape="line" />
      <Skeleton shape="circle" />
    </Stack>
  );
}

export function MarksSection() {
  return (
    <Stack gap="s20">
      <SectionHeading title="Marks" />
      <Toggles />
      <Indicators />
    </Stack>
  );
}

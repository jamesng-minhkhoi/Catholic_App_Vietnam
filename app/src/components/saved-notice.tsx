import { AppText } from '@/primitives/app-text';
import { Group } from '@/primitives/group';
import { Icon, type IconName } from '@/primitives/icon';
import { Box } from '@/primitives/parts/box';
import { Stack } from '@/primitives/stack';

export type SavedNoticeProps = {
  icon?: IconName;
  title: string;
  detail?: string;
};

export function SavedNotice({ icon = 'no-internet', title, detail }: SavedNoticeProps) {
  return (
    <Group>
      <Box
        direction="row"
        align="center"
        gap="row"
        padY="s12"
        minHeight="rowTallMin"
      >
        <Icon name={icon} size="icon" tone="textQuiet" />
        <Stack fill gap="pairTight">
          <AppText type="body" tone="text">{title}</AppText>
          {detail ? <AppText type="label" tone="textQuiet">{detail}</AppText> : null}
        </Stack>
      </Box>
    </Group>
  );
}

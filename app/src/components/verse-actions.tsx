import { useLargeText } from '@/primitives/parts/use-large-text';
import { AppText } from '@/primitives/app-text';
import { GlassSurface } from '@/primitives/glass-surface';
import type { IconName } from '@/primitives/icon';
import { RoundButton } from '@/primitives/round-button';
import { Stack } from '@/primitives/stack';

export type VerseActionsProps = {
  reference: string;
  hint?: string;
  closeLabel: string;
  onClose: () => void;
  copyLabel: string;
  shareLabel: string;
  saveLabel: string;
  noteLabel: string;
  highlightLabel: string;
  onCopy?: () => void;
  onShare?: () => void;
  onSave?: () => void;
  onNote?: () => void;
  onHighlight?: () => void;
  saved?: boolean;
  highlighted?: boolean;
  copyDisabled?: boolean;
  visible?: boolean;
};

type VerseAction = {
  key: string;
  label: string;
  icon: IconName;
  onPress?: () => void;
  disabled?: boolean;
  selected?: boolean;
};

function renderAction(action: VerseAction) {
  return (
    <Stack key={action.key} direction="column" align="center" gap="pairTight">
      <RoundButton
        label={action.label}
        icon={action.icon}
        variant="light"
        size="verseActionButton"
        selected={action.selected}
        disabled={action.disabled}
        onPress={action.onPress}
      />
      <AppText type="label" align="center">{action.label}</AppText>
    </Stack>
  );
}

export function VerseActions({
  reference,
  hint,
  closeLabel,
  onClose,
  copyLabel,
  shareLabel,
  saveLabel,
  noteLabel,
  highlightLabel,
  onCopy,
  onShare,
  onSave,
  onNote,
  onHighlight,
  saved,
  highlighted,
  copyDisabled,
  visible = true,
}: VerseActionsProps) {
  const large = useLargeText();
  if (!visible) return null;

  const actions: VerseAction[] = [
    { key: 'copy', label: copyLabel, icon: 'copy', onPress: onCopy, disabled: copyDisabled },
    { key: 'share', label: shareLabel, icon: 'share', onPress: onShare },
    { key: 'save', label: saveLabel, icon: saved ? 'bookmark-solid' : 'bookmark', onPress: onSave, selected: saved },
    { key: 'note', label: noteLabel, icon: 'note', onPress: onNote },
    { key: 'highlight', label: highlightLabel, icon: 'highlight', onPress: onHighlight, selected: highlighted },
  ];

  return (
    <GlassSurface variant="shortSheet" radius="floatingSheet">
      <Stack direction="column" gap="item" pad="s16">
        <Stack direction="row" align="center" gap="item">
          <RoundButton label={closeLabel} icon="close" onPress={onClose} />
          <Stack fill direction="column" gap="pairTight">
            <AppText type="body">{reference}</AppText>
            {hint ? <AppText type="label" tone="textQuietOnGlass">{hint}</AppText> : null}
          </Stack>
        </Stack>
        <Stack direction="row" align="flex-start" wrap={large} justify="space-between">
          {actions.map(renderAction)}
        </Stack>
      </Stack>
    </GlassSurface>
  );
}

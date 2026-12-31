import { AppText } from '@/primitives/app-text';
import { Button } from '@/primitives/button';
import type { IconName } from '@/primitives/icon';
import { RoundButton } from '@/primitives/round-button';
import { SearchField, type SearchFieldVariant } from '@/primitives/search-field';
import { SoftEdge } from '@/primitives/soft-edge';
import { Stack } from '@/primitives/stack';

export type TopBarAction = {
  key: string;
  label: string;
  icon: IconName;
  glyph?: string;
  selected?: boolean;
  disabled?: boolean;
  onPress?: () => void;
};

export type TopBarSearch = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  clearLabel: string;
  label?: string;
  onClear?: () => void;
  variant?: SearchFieldVariant;
  editable?: boolean;
  autoFocus?: boolean;
};

export type TopBarProps = {
  insetByParent?: boolean;
  backLabel?: string;
  onBack?: () => void;
  actions?: readonly TopBarAction[];
  search?: TopBarSearch;
  skipLabel?: string;
  onSkip?: () => void;
  title?: string;
  scrolled?: boolean;
  onPhoto?: boolean;
};

function renderActions(actions: readonly TopBarAction[], onPhoto?: boolean) {
  return actions.map((action) => (
    <RoundButton
      key={action.key}
      label={action.label}
      icon={action.icon}
      glyph={action.glyph}
      variant={onPhoto ? 'onPhoto' : 'light'}
      selected={action.selected}
      disabled={action.disabled}
      onPress={action.onPress}
    />
  ));
}

function renderBack(backLabel?: string, onBack?: () => void, onPhoto?: boolean) {
  if (!backLabel) return null;
  return (
    <RoundButton
      label={backLabel}
      icon="chevron-left"
      variant={onPhoto ? 'onPhoto' : 'light'}
      onPress={onBack}
    />
  );
}

function renderSearchBar(props: TopBarProps) {
  if (!props.search) return null;
  return (
    <Stack direction="row" align="center" gap="groupTight" padX={props.insetByParent ? undefined : 's16'} padY="s4">
      {renderBack(props.backLabel, props.onBack, props.onPhoto)}
      <Stack fill>
        <SearchField
          value={props.search.value}
          onChangeText={props.search.onChangeText}
          placeholder={props.search.placeholder}
          clearLabel={props.search.clearLabel}
          label={props.search.label}
          onClear={props.search.onClear}
          variant={props.search.variant}
          editable={props.search.editable}
          autoFocus={props.search.autoFocus}
        />
      </Stack>
      {props.actions?.length ? (
        <Stack direction="row" align="center" gap="s8">{renderActions(props.actions, props.onPhoto)}</Stack>
      ) : null}
    </Stack>
  );
}

function renderCompactTitle(title?: string, scrolled?: boolean) {
  if (!scrolled || !title) return <Stack fill />;
  return (
    <Stack fill align="center">
      <AppText type="body" align="center">{title}</AppText>
    </Stack>
  );
}

export function TopBar(props: TopBarProps) {
  if (props.search) return renderSearchBar(props);

  return (
    <Stack direction="column" gap="s4">
      {props.scrolled ? <SoftEdge variant="statusBar" placement="top" /> : null}
      <Stack direction="row" align="center" gap="groupTight" padX={props.insetByParent ? undefined : 's16'} padY="s4">
        {renderBack(props.backLabel, props.onBack, props.onPhoto)}
        {renderCompactTitle(props.title, props.scrolled)}
        {props.skipLabel ? (
          <Button
            label={props.skipLabel}
            variant="compact"
            fullWidth={false}
            onPress={props.onSkip}
          />
        ) : null}
        {props.actions?.length ? (
          <Stack direction="row" align="center" gap="s8">{renderActions(props.actions, props.onPhoto)}</Stack>
        ) : null}
      </Stack>
    </Stack>
  );
}

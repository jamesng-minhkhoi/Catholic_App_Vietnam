import { AppText } from '@/primitives/app-text';
import { Button } from '@/primitives/button';
import type { IconName } from '@/primitives/icon';
import { RoundButton } from '@/primitives/round-button';
import { SearchField, type SearchFieldVariant } from '@/primitives/search-field';
import { SoftEdge } from '@/primitives/soft-edge';
import { Stack } from '@/primitives/stack';
import { GuideHighlight } from '@/primitives/guide-highlight';
import type { GuideStep } from '@/primitives/parts/guide-state';

export type TopBarAction = {
  key: string;
  label: string;
  icon: IconName;
  glyph?: string;
  selected?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  guideStep?: GuideStep;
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

type ReaderControls = {
  fontLabel: string; fontGlyph: string; onFont: () => void; fontGuideStep?: GuideStep;
  saveLabel: string; savedLabel: string; selected: boolean; disabled: boolean; onSave: () => void;
};

function readerActions(reader: ReaderControls): TopBarAction[] {
  return [
    { key: reader.fontLabel, label: reader.fontLabel, icon: 'text-size', glyph: reader.fontGlyph, onPress: reader.onFont, guideStep: reader.fontGuideStep },
    { key: reader.saveLabel, label: reader.selected ? reader.savedLabel : reader.saveLabel,
      icon: reader.selected ? 'bookmark-solid' : 'bookmark', selected: reader.selected, disabled: reader.disabled, onPress: reader.onSave },
  ];
}

export type TopBarProps = {
  reader?: ReaderControls;
  insetByParent?: boolean;
  backLabel?: string;
  onBack?: () => void;
  backGuideStep?: GuideStep;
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
    <GuideHighlight key={action.key} step={action.guideStep ?? 0}><RoundButton
      label={action.label}
      icon={action.icon}
      glyph={action.glyph}
      variant={onPhoto ? 'onPhoto' : 'light'}
      selected={action.selected}
      disabled={action.disabled}
      onPress={action.onPress}
    /></GuideHighlight>
  ));
}

function renderBack(backLabel?: string, onBack?: () => void, onPhoto?: boolean, guideStep?: GuideStep) {
  if (!backLabel) return null;
  return (
    <GuideHighlight step={guideStep ?? 0}><RoundButton
      label={backLabel}
      icon="chevron-left"
      variant={onPhoto ? 'onPhoto' : 'light'}
      onPress={onBack}
    /></GuideHighlight>
  );
}

function renderSearchBar(props: TopBarProps) {
  if (!props.search) return null;
  return (
    <Stack direction="row" align="center" gap="groupTight" padX={props.insetByParent ? undefined : 's16'} padY="s4">
      {renderBack(props.backLabel, props.onBack, props.onPhoto, props.backGuideStep)}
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
  const actions = props.reader ? readerActions(props.reader) : props.actions;

  return (
    <Stack direction="column" gap="s4">
      {props.scrolled ? <SoftEdge variant="statusBar" placement="top" /> : null}
      <Stack direction="row" align="center" gap="groupTight" padX={props.insetByParent ? undefined : 's16'} padY="s4">
        {renderBack(props.backLabel, props.onBack, props.onPhoto, props.backGuideStep)}
        {renderCompactTitle(props.title, props.scrolled)}
        {props.skipLabel ? (
          <Button
            label={props.skipLabel}
            variant="compact"
            fullWidth={false}
            onPress={props.onSkip}
          />
        ) : null}
        {actions?.length ? (
          <Stack direction="row" align="center" gap="s8">{renderActions(actions, props.onPhoto)}</Stack>
        ) : null}
      </Stack>
    </Stack>
  );
}

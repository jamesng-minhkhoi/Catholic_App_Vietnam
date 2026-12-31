import { useState } from 'react';

import { FieldError } from '@/primitives/field-error';
import { LongTextField } from '@/primitives/long-text-field';
import { SearchField } from '@/primitives/search-field';
import { SectionHeading } from '@/primitives/section-heading';
import { Stack } from '@/primitives/stack';
import { vi } from '@/i18n/vi';

function SearchSamples() {
  const [empty, setEmpty] = useState('');
  const [bible, setBible] = useState(vi.tabs.bible);
  const [churches, setChurches] = useState(vi.tabs.churches);
  return (
    <Stack gap="s12">
      <SearchField
        value={empty}
        onChangeText={setEmpty}
        placeholder="SearchField bible"
        label="SearchField bible"
        clearLabel={vi.common.clearSearch}
        onClear={() => setEmpty('')}
        variant="bible"
      />
      <Stack gap="s4">
        <SearchField
          value={bible}
          onChangeText={setBible}
          placeholder="SearchField bible with content"
          label="SearchField bible with content"
          clearLabel={vi.common.clearSearch}
          onClear={() => setBible('')}
          variant="bible"
        />
        <FieldError message={vi.bibleReader.copyNotAllowed} />
      </Stack>
      <SearchField
        value={churches}
        onChangeText={setChurches}
        placeholder={vi.map.searchPlaceholder}
        label="SearchField churches with content"
        clearLabel={vi.common.clearSearch}
        onClear={() => setChurches('')}
        variant="churches"
      />
    </Stack>
  );
}

function TextSamples() {
  const [empty, setEmpty] = useState('');
  const [note, setNote] = useState(vi.note.autoSave);
  const [grouped, setGrouped] = useState(vi.note.autoSave);
  const [error, setError] = useState('');
  return (
    <Stack gap="s12">
      <LongTextField
        value={empty}
        onChangeText={setEmpty}
        placeholder={vi.note.placeholder}
        label="LongTextField note empty"
        variant="note"
      />
      <LongTextField
        value={note}
        onChangeText={setNote}
        placeholder={vi.note.placeholder}
        label={vi.note.title}
        variant="note"
      />
      <LongTextField
        value={grouped}
        onChangeText={setGrouped}
        placeholder={vi.note.placeholder}
        label="LongTextField grouped with content"
        variant="grouped"
      />
      <LongTextField
        value={error}
        onChangeText={setError}
        placeholder={vi.note.placeholder}
        label="LongTextField grouped with error"
        variant="grouped"
        error={vi.note.saveError}
      />
    </Stack>
  );
}

export function FieldsSection() {
  return (
    <Stack gap="s20">
      <SectionHeading title="Fields" />
      <SearchSamples />
      <TextSamples />
    </Stack>
  );
}

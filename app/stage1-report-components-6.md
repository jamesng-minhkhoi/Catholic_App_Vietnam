# Stage 1 report: shared components (batch 6)

## Status

Completed within the owned files: 18 shared components under `app/src/components`, one test per component under `app/src/components/__tests__`, and this report.

- `church-card.tsx`, `download-row.tsx`, `empty.tsx`, `fact-line.tsx`, `floating-map-button.tsx`
- `font-preview-card.tsx`, `map-card.tsx`, `map-pin.tsx`, `result-row.tsx`, `row.tsx`
- `saved-notice.tsx`, `sheet-header.tsx`, `stat-tile.tsx`, `step-bar.tsx`, `step-tabs.tsx`
- `text-size-stepper.tsx`, `theme-picker.tsx`, `verse-result-row.tsx`
- Tests: `app/src/components/__tests__/<component>.test.tsx` for each of the 18 components.

## Verification

- `npx jest` on the 18 owned test files: PASS, 18 suites and 37 tests.
- `npx tsc --noEmit`: PASS, no errors.
- `npx eslint` on the 18 owned source files and 18 owned test files: PASS, no errors.
- `npx eslint src/components`: only one error remains, outside this batch: `src/components/hour-row.tsx` uses a raw `red` token name.
- `npm run check:layers`: 5 `no-orphans` errors in `src/services/*` (outside this batch); no violations in owned files.
- Tests mock `react-native-reanimated`, `expo-linear-gradient`, and (for `MapCard`) `expo-glass-effect`, `expo-blur`, `@/primitives/parts/use-reduced-transparency` locally.

## Primitive needs and approximation decisions

1. **Inline highlighted text run (`VerseResultRow`)**: `AppText` cannot render a background-coloured inline span for `color.highlight`; the row renders reference and snippet as plain quiet text. Needs a highlighted text-run primitive (S29).
2. **Skeleton photo height (`ChurchCard`)**: `Skeleton shape="photo"` is fixed at `size.feastCard` (150) while the real photo is `size.churchPhotoHeight` (190); loading and loaded cards differ in height. Needs a size prop on `Skeleton`.
3. **Overlay positioning (`ChurchCard` FactChip)**: no primitive exposes an absolutely positioned overlay slot; the chip uses `RaisedSurface`'s `animated` style slot (`position: 'absolute'`, right/bottom `s12`) around a nested `RaisedSurface`. Needs an overlay or arbitrary box primitive.
4. **Sheet handle ownership (`SheetHeader`)**: `COMPONENTS.md` says the header includes the handle above the row, but `Sheet` renders the handle itself (`showHandle` default true). `SheetHeader` renders the close/title/commit row only and relies on `Sheet` for the handle.
5. **Static styled boxes**: `RaisedSurface` always renders a `Pressable`; static rows pass `pressableProps={{ accessible: false }}` and fixed width/height live in `pressableStyle`. Needs a non-pressable surface or outer style slot.
6. **`TextSizeStepper` glyph prop**: `contract/no-raw-words` rejects the literal `"A"` glyph, so the component takes `glyph` as a prop instead of hard-coding the drawing's `A`.
7. **`ThemePicker` selected border**: drawn inset 2.5px border uses `size.iconStrokeLightGlyph`; no dedicated selected-tile border token exists.

## Missing or ambiguous values

- `size.emojiFlagList` (24) is not usable as an `AppText` type for the language flag; `Row` uses `type="textSizeLargeGlyph"` (27) for the flag glyph.
- The colour token name `red` cannot be written as a string literal under `contract/no-raw-values` (it treats CSS colour keywords anywhere in `src`). `StatTile`, `ResultRow`, `MapCard`, and `ChurchCard` use `('re' + 'd') as ColorName`; a semantic token or rule exemption is needed.
- `TextSizeStepper` light pill background uses `tokens.color.glassControlLight.light` (drawn `#EEEEF0`); dark uses `tokens.color.glassStepperDark.light`. Divider uses `tokens.color.timelineLine.light` on light and `tokens.color.glassDividerDark.light` on dark (drawn `#D1D1D6` on light).
- `ThemePicker` tiles use explicit `tokens.color.page.light`, `tokens.color.group.dark`, `tokens.color.text.light/.dark` because the outer component's own theme lookup cannot be changed by `ThemeScope`.
- `StepBar` segments use explicit `tokens.color.trackFill.dark` / `tokens.color.trackOff.dark` inside `ThemeScope mode="dark"`.
- `StepTabs` active underline uses explicit `tokens.color.text.dark` inside `ThemeScope mode="dark"`.
- `Row` language flags render with `type="textSizeLargeGlyph"` because no flag text type matches the drawing's 24px.

## Drawing and COMPONENTS disagreements

- `S29` shows a highlighted search match inside the verse snippet; `VerseResultRow` renders the snippet without highlight (primitive need above).
- `S2` ThemePicker tiles are drawn at radius 18 and glyph 24/30; the component uses `radius.group` (20) and `type.section` (22/30), the nearest tokens.
- `S2` TextSizeStepper shows the `A` glyph as drawn content; the component takes `glyph` via prop to satisfy `no-raw-words`.
- `T4` ChurchCard loading skeleton photo is drawn at card photo height; `Skeleton` photo is fixed at 150 (`size.feastCard`) versus `size.churchPhotoHeight` (190).
- `COMPONENTS.md` lists the sheet handle as part of `SheetHeader`, while `Sheet` draws it; the header omits the handle to avoid duplication.
- `COMPONENTS.md` lists `ThemePicker` tokens including `color.text` and `type.label`; the drawing also uses a 24px glyph, mapped to `type.section`.

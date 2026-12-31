# Stage 1 report: shared components (batch 8)

## Status

Completed all owned files: 11 shared components under `app/src/components`, their tests under `app/src/components/__tests__`, 3 new primitives under `app/src/primitives/parts`, `app/src/primitives/skeleton.tsx`, and this report.

- Components: `step-bar.tsx`, `step-tabs.tsx`, `night-prayer-footer.tsx`, `text-size-stepper.tsx`, `theme-picker.tsx`, `church-card.tsx`, `map-card.tsx`, `result-row.tsx`, `fact-line.tsx`, `row.tsx`, `verse-result-row.tsx`
- New primitives: `primitives/parts/box.tsx`, `primitives/parts/marked-text.tsx`, `primitives/parts/flag-glyph.tsx`
- Updated primitive: `primitives/skeleton.tsx` (`churchPhoto` shape at `size.churchPhotoHeight`)

## Changes

- Replaced raw token imports and colour type casts with `useTheme()` / token-name props. `soonest` now marks the next Mass red in `ChurchCard`, `MapCard`, and `ResultRow`; normal times stay on the card's text tone.
- Wrapped always-dark parts (`StepBar`, `StepTabs`, `NightPrayerFooter`) in `ThemeScope mode="dark"`. `TextSizeStepper` and `ThemePicker` scope each surface to its light/dark variant so their colours do not depend on the app theme.
- Replaced static `RaisedSurface` usage with non-pressable `Box`; `NightPrayerFooter` now uses a static panel with top-only `nightFooter` radius, and its ProgressBar segments stay inside the dark scope.
- `ChurchCard` photo uses a fixed `churchPhotoHeight` frame with the distance chip in a `bottomRight` overlay box; loading uses `Skeleton shape="churchPhoto"`.
- `FactLine` accepts `lines` for labelled schedule rows (label left, value right) while keeping the right-edge action button and omit-when-empty behaviour.
- `Row` switch rows expose one accessible `switch` element (inner `Switch` is hidden from accessibility), language rows put `FlagGlyph` beside the value at the right with a chevron, and `FlagGlyph` supplies the flag glyph at `size.emojiFlagList`.
- `VerseResultRow` highlights matched text through `MarkedText` (`query`, `match`, `highlight`), with accent-insensitive matching and `color.highlight` background plus `color.text`.
- `StepBar` exposes progressbar accessibility values; static rows and headings remain readable without fake press targets.

## Verification

- `npx tsc --noEmit`: PASS.
- `npx jest src/components src/primitives`: PASS, 45 suites and 114 tests. Added assertions cover red `soonest` times, dark colours on a light app, switch single-element semantics, language flag/value row, FactLine schedule lines, verse highlight, church photo skeleton, overlay corner, and light/dark theme previews.
- `npx eslint` on all owned source and test files: PASS.
- `npm run check:layers`: only 5 pre-existing `no-orphans` errors in `src/services/*` outside this batch.
- `npm run check:copies`: only the pre-existing `hour-row.tsx` / `timeline-row.tsx` clone outside this batch.
- `npm run check:tokens`: PASS.
- `npm run check:unused`: repo-wide existing findings remain; new exported prop helper types `FactLineItem`, `StepTab`, `TextSizeStepperVariant` are listed as unused exports.

## Primitive needs and approximation decisions

1. **`Box`**: non-pressable layout/surface primitive supporting token backgrounds, radius, size, gaps, borders, `bottomRight` overlay placement, and top-only radius. `corner` is intentionally limited to the overlay case used by `ChurchCard`; arbitrary corner radii are not exposed.
2. **`MarkedText`**: paragraph/highlight primitive used by `VerseResultRow`; matching folds Vietnamese diacritics and supports string or string-array match terms. It renders nested `Text` spans rather than a layout block.
3. **`FlagGlyph`**: emoji flag text at `size.emojiFlagList`; hidden from individual accessibility while remaining visible to RNTL text queries used by the language-row test.
4. **`Skeleton`**: added `churchPhoto` shape rather than a one-off size prop so loading and loaded `ChurchCard` heights match.
5. **Language row semantics**: `Row variant="language"` renders as a button with flag + value + chevron (matching S16) rather than a radio choice; `variant="choice"` keeps the radio mark.
6. **Night prayer footer radius**: `nightFooter` is applied to the top corners only; the bottom edge stays square as drawn.
7. **FactLine action target**: the right-edge action remains a `Press` button; the surrounding row is static unless `onPress` is supplied.

## Missing or ambiguous values

- `Row` language chevron uses the same `iconChevron` token as other rows; no separate language chevron token exists.
- `Box` chosen border uses `size.iconStrokeLightGlyph`, the nearest token to the drawn 2.5px selected-tile inset border.
- `TextSizeStepper` takes `glyph` from the caller because a literal `A` is rejected by `contract/no-raw-words`.

## Drawing and COMPONENTS disagreements

- `S16` shows the language row as a picker-opening row with a right chevron; the old `language` variant behaved like a radio choice. The component now follows S16.
- `S5` schedule line labels and values use `type.body` with quiet/value tones; no separate schedule row type token exists.
- `S29` highlighted text uses nested `Text` styling because `AppText` has no inline span API.

## Notes

- Owned test files were updated without weakening existing assertions; all prior tests continue to pass.
- Tests mock `react-native-reanimated`, `expo-linear-gradient`, and (for `MapCard`) the glass fallback hooks locally, as in prior batches.

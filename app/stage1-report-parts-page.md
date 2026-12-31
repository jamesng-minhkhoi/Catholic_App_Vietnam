# Stage 1 report: parts page

## Shared component previews

Use `?section=church&mode=light` or replace the section key and choose `dark`. ScrollList supplies the theme side margin. All examples use fixed data and static callbacks.

| Section keys | Examples |
| --- | --- |
| church, church-2, church-3 | Soonest and later Mass, missing time and missing picture, loading |
| church-facts | Address, schedule, phone, verification action and result rows |
| rows, rows-2 | Five grouped row variants, switches, loading, disabled and all five download states |
| sheets | Tall and glass headers, paired statistics, saved notice, message and empty state |
| map-parts | Three pin states, photo-backed card and floating buttons |
| reading-tools | Both stepper variants, both theme selections, font sample and accent-insensitive verse match |
| night | Progress, tabs and footer on black |
| calendar-parts, calendar-parts-2 | December 2026 open and folded, day states, chapter cells and navigation |

S23 shows Nguồn bản văn. The night preview uses Kinh Tối from S4. The two WebP files in src/dev are copies of church-standin and me-thien-chua-square from design/assets. The folded grid receives the final week because MonthGrid displays the first supplied week when folded.

Final checks passed with `npx tsc --noEmit`, `npx jest src/dev` (42 tests across 21 sections in two modes) and `npx eslint src/dev`. No requested state was blocked by a component API. Device layout, image rendering and screen fit remain unverified because the app was not started.

## Status

Completed within the owned files: the development parts page, its route, the root layout, the section tests, and this report.

- `app/src/dev/parts-page.tsx`: page shell, controls, section routing and theme scope.
- `app/src/dev/parts-sections/`: one file per section:
  - `colours-section.tsx`
  - `buttons-section.tsx`
  - `round-button-section.tsx`
  - `choice-chip-section.tsx`
  - `fields-section.tsx`
  - `marks-section.tsx`
  - `pictures-section.tsx`
  - `surfaces-section.tsx`
  - `icons-section.tsx`
- `app/src/dev/box.tsx`: development-only styled wrapper around `View` for photo frames, swatches, and overlays.
- `app/src/dev/images.ts`: photo `require` sources.
- `app/src/dev/__tests__/parts-page.test.tsx`: renders every section in light and dark mode.
- `app/src/app/_layout.tsx`: fonts, splash screen, gesture root, safe area provider, data provider, headerless stack.
- `app/src/app/index.tsx`: renders the parts page.
- `app/stage1-report-parts-page.md`: this report.

## Opening the page

- Default: Colours, light mode.
- Sections via `?section=colours|buttons|round-button|choice-chip|fields|marks|pictures|surfaces|icons`.
- Dark mode via `?mode=dark`; the header switch updates the same route params.
- The page uses `PageFrame variant="edgeToEdge"` and `ScrollList`; the controls header has `padY="s32"` to approximate the status-bar area without importing another native module.
- Section chips use `ChoiceChip role="tab"` with `selected`; the dark switch is the primitive `Switch` labelled with `vi.textSize.dark`.

## What the page covers

- **Colours and text styles**: all color tokens from the themed palette and all 18 type styles.
- **Buttons**: `main`, `second`, `onBlack`, `text`, `compact`, leading icon, disabled with `unavailableReason`, busy with `busyLabel`, and full-width.
- **RoundButton**: `light`, `onBlack`, `onPhoto`; both `roundButton` and `verseActionButton` sizes; selected and disabled samples.
- **ChoiceChip**: plain, emoji, count, chosen, and unavailable rows.
- **Fields**: both `SearchField` variants empty and filled; both `LongTextField` variants empty and filled; grouped field with error; standalone `FieldError`.
- **Marks**: Switch on/off; RadioMark unchecked/checked/done; TodayMark; ProgressBar; Slider; Spinner; Skeleton `photo`, `group`, `line`, and `circle`.
- **Pictures**: Photo with and without a picture; Avatar both sizes with and without a picture; both Thumb variants; SoftEdge over a photo; FactChip on a photo.
- **Surfaces**: Group; solid taller Sheet; short glass Sheet over a photo; all four GlassSurface variants over a photo; all three GrabHandle variants.
- **Icons**: every `iconNames` entry in a wrapped grid with its name.

## Verification

- `npx tsc --noEmit`: PASS.
- `npx jest src/dev`: PASS, 1 suite, 18 tests (9 sections × 2 modes).
- `npx eslint src/dev src/app/_layout.tsx src/app/index.tsx`: 3 violations, all import-only:
  - `app/src/app/_layout.tsx:6` — `contract/no-raw-native`: importing `react-native-gesture-handler` is only allowed in `src/primitives`. The root layout needs the gesture root provider.
  - `app/src/app/index.tsx:1` — `contract/route-files-thin`: route files may only import screens and expo-router. The route intentionally imports `@/dev/parts-page`.
  - `app/src/dev/box.tsx:2` — `contract/no-raw-native`: importing `View` from `react-native`. The development page needs a styled raw box for photo frames, swatches, and overlays because `Stack` has no style prop.
- No other ESLint errors or warnings were reported for the owned files.

## Primitive issues (not edited)

1. **GlassSurface short-sheet radius conflicts with Sheet** — `app/src/primitives/glass-surface.tsx:20`
   - `GlassSurface` returns `theme.radius.sheet` (28) for `variant="shortSheet"`.
   - `Sheet` uses `theme.radius.floatingSheet` (38) for short glass sheets (`app/src/primitives/sheet.tsx:23` and `:41`) and hides the mismatch by passing an explicit `radius` at `sheet.tsx:56`.
   - COMPONENTS lists `radius.floatingSheet` (not `radius.sheet`) among GlassSurface tokens. A standalone `GlassSurface variant="shortSheet"` therefore gets the wrong corner radius.

2. **Unavailable text token is never used** — `app/src/theme/tokens.generated.ts:1206` defines `unavailable.text: #8A8A90`, and Button’s COMPONENTS tokens include `build.unavailable`, but:
   - disabled Button text uses `tone: 'textQuiet'` at `app/src/primitives/button.tsx:81`;
   - Button unavailable reason uses `tone="textQuiet"` at `app/src/primitives/button.tsx:122`;
   - disabled ChoiceChip uses `textQuiet` at `app/src/primitives/choice-chip.tsx:33` and `:90`;
   - disabled RoundButton uses `textQuiet` at `app/src/primitives/round-button.tsx:32`.
   - The `tokens.unavailable.text` value is unused anywhere in `src`. Light disabled text is therefore `#68686D` instead of the dedicated `#8A8A90`; dark mode falls back to `textQuiet` `#AEAEB2`.

3. **ChoiceChip count is not in the default spoken label** — `app/src/primitives/choice-chip.tsx:81`
   - The label comes only from `labelFor(spokenLabel, label)` (`choice-chip.tsx:65-66`); `count` is rendered visually at `choice-chip.tsx:113` but never appended.
   - DESIGN.md:72-73 says VoiceOver reads a chip count in full (for example “Tân Ước, 27 sách”). Callers must pass `spokenLabel` manually to get that behavior.

4. **RoundButton `onPhoto` is identical to `light` and several tokens are unused** — `app/src/primitives/round-button.tsx:37-40`
   - The `onPhoto` branch returns the exact same gradient, shadow, and `text` tone as the default `light` branch.
   - `color.roundButtonDark`, `color.sheetClose`, `color.glassControlLight`, and `color.glassControlDark` are listed for RoundButton in COMPONENTS.md:107 but are not referenced anywhere in `src`.
   - `selected` is passed to `useTappable` for accessibility but does not affect `lookFor`/rendering; the saved state relies on the caller swapping the icon to a solid name. The primitive report calls the on-photo choice based on approved photo-header controls, so this item needs design confirmation rather than an assumed fix, especially in dark mode.

## Notes

- Sample text uses `vi` keys where an appropriate key exists; where no key exists, the part or state name is used (for example `"FactChip"` as a value because there is no distance string key).
- `Thumb` samples always provide a source because `Thumb` returns `null` for a missing picture.
- The dev page uses no raw numeric style values; dimensional and color values come from `theme`/`tokens`, with only `0`, `1`, and `-1` used where necessary.

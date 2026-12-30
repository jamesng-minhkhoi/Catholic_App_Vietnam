# Stage 0 Report: Tokens and Components

Audit of all 45 first-release HTML boards in `design/source/` (skipping S6 Mân Côi), compared against `DESIGN.md`, `design/tokens.json`, `design/COMPONENTS.md`, `design/MOTION.md`, and `design/ASSETS.md`.

No locked values in `tokens.json` or `COMPONENTS.md` were changed or deleted. `color.onRed` stays `#FFFFFF` while dark-mode words on light red remain undecided.

## 1. Added tokens in `design/tokens.json`

### Colors (`color.*`)
| Token | Value | Boards / rules |
|---|---|---|
| `onPhoto` | `#FFFFFF` | Main, E2, DWord, T2, T2E, T3, S3, S22, S27, DGlass |
| `onPhotoSecondary` | `#C3C9D1` | Main, E2, DWord (hero date line) |
| `onPhotoMeta` | `#DDE1E6` | Main, E2, DWord (hero liturgical meta line) |
| `onPhotoSubtitle` | `#DDDDE0` | T2, T2E, S3, S22, S27, DGlass |
| `photoBackdrop` | `#1B2430` | Main, E1, E2, DWord, T3, S3, S5, S22, DGlass |
| `factChipBg` | `rgba(0, 0, 0, 0.64)` | T4, T4S, E4, S5 |
| `textOnGlass` | light `#1D1D1F`, dark `#FFFFFF` | DESIGN.md, all glass boards |
| `textQuietOnGlass` | light `#454549`, dark `#D6D6DB` | DESIGN.md, all glass boards |
| `glassFallback` | light `rgba(255, 255, 255, 0.72)`, dark `rgba(34, 34, 36, 0.76)` | DESIGN.md, DGlass, DWord |
| `glassMapCardFallback` | `rgba(255, 255, 255, 0.46)` | DESIGN.md (46% on map), S11, DGlass |
| `glassGroupLight` | `rgba(255, 255, 255, 0.55)` | S23 |
| `glassControlLight` | `rgba(118, 118, 128, 0.14)` | Main, T3, T4, T4S, T5, E2, E4, E5, S14, S23, S29 |
| `glassControlDark` | `rgba(255, 255, 255, 0.14)` | DGlass (dark reader close button) |
| `glassTabActiveDark` | `rgba(255, 255, 255, 0.15)` | T2, T2E, DGlass |
| `glassStepperDark` | `rgba(255, 255, 255, 0.12)` | DGlass (dark reader A/A pill) |
| `glassDividerDark` | `rgba(255, 255, 255, 0.2)` | DGlass (dark reader A/A divider) |
| `divider.light` | `#E5E5EA` | E1, T3, T5, S5, S7, S12-S20, S23-S25, S29, S30 |
| `iconMuted` | light `#8E8E93`, dark `#AEAEB2` | T3, T5, S3, S12-S26, S30, T2, T2E, DESIGN.md |
| `highlight` | light `#FFF1A3`, dark `#5C4B10` | S1, S9, S23, S29, S9D, DGlass, DESIGN.md |
| `chipCount.light` | `#55555A` | T3, DESIGN.md |
| `sheetClose` | light `#F0F0F2`, dark `rgba(255, 255, 255, 0.14)` | S2, S10, S12, S13, S13B, S28, DGlass |
| `switchOff.light` | `#E1E1E5` | S13, S18, S20 |
| `trackOff` | light `#DCDCE0`, dark `#48484A` | E1, S19, S4 |
| `trackFill` | light `#1D1D1F`, dark `#FFFFFF` | E1, S2, S19, S4 |
| `handleCalendar` | `#C9C9CE` | T2, T2E, S27, DGlass |
| `handleSheet` | `#C7C7CC` | S12, S13, S13B, S28 |
| `handleOnGlass` | `rgba(60, 60, 67, 0.35)` | S23, S27, DGlass |
| `scrim` | `rgba(0, 0, 0, 0.1)` | S23, S27, DGlass |
| `userLocation` | `#0A84FF` | S11, DGlass, DESIGN.md |
| `userLocationHalo` | `rgba(10, 132, 255, 0.18)` | S11, DGlass |
| `floatingActionBg.light` | `#1D1D1F` | T4, T4S |
| `floatingActionText.light` | `#FFFFFF` | T4, T4S |
| `mapPinChosenBg.light` | `#1D1D1F` | S11, DGlass, DESIGN.md |
| `mapPinChosenText.light` | `#FFFFFF` | S11, DGlass |
| `chapterCurrent.light` | `#E5E5EA` | S8 |
| `buttonOnBlackBg` | `#FFFFFF` | S4, DESIGN.md |
| `buttonOnBlackText` | `#000000` | S4 |
| `buttonMainPressed` | `#B52611` | `tokens.json` (`drawnOnCanvas.button.mainPressed`) |
| `tabIconCutoutDark` | `#2C2C2E` | ASSETS.md |

### Typography (`type.*`, `font.*`)
- `type.dropCap`: `68 / 64`, 400 (S1, S2, S23)
- `type.cardTitle`: `20 / 27`, 400 (T2, T2E, T4, T4S, E4, S11, S27, DGlass)
- `type.calendarDay`: `19 / 25`, 400 (T2, T2E, S27, DGlass)
- `type.chip`: `16 / 22`, 400 (T3, T4, E4, E5, S1, S4, S23, S26, E1)
- `type.compactButton`: `16 / 22`, 500 (T4, T4S, S28)
- `type.timelineDay`: `16 / 22`, 400 (T2, T2E, S26, DGlass, DESIGN.md)
- `type.small`: `13 / 18`, 400 (T2, T2E, S26, S27, DGlass; also raised SmallText 13 with line 0 on S1, S2, S9, S9D, S10, S23, T3)
- `type.tabLabel`: `10 / 13`, 500 (Main, T2-T5, E2, E4, E5, S14, S29)
- `type.textSizeLargeGlyph`: `27 / 27`, 400 (E1, S2)
- `font.systemTabFamily`: `"System"` (DESIGN.md)
- `font.sectionTracking`: `"-0.015em"` (T5, S15, S24, S26, S29)
- `font.cardTitleTracking`: `"-0.01em"` (T4, T4S, E4, S8)
- `font.numberTracking`: `"-0.035em"` (Main, E2, DWord)
- `font.dropCapTracking`: `"-0.04em"` (S1, S2, S23)

### Radii, sizes, edges (`radius.*`, `size.*`, `edge.*`)
- `radius`: `timelineLine` (1, T2/S26), `todayTab` (1.5, T2), `progressBar` (2, S4/S19), `handle` (3, T2/S12/S23/E1/S2), `todayBody` (8, T2/DESIGN.md), `nightFooter` (32, S4), `floatingSheet` (38, S2/S10/S23/S27/DGlass), `circle` ("50%").
- `size` icons and emoji: `iconChevron` (16), `iconFactChip` (17), `iconClear` (18), `iconSmall` (20), `icon` (22), `iconVerseAction` (23, S10), `iconLarge` (24), `iconTab` (27), `iconEmpty` (30, E3/E5/S13B), `iconNoPhoto` (36, T4S), `iconStroke` (2), `iconStrokeLightGlyph` (2.5), `emojiChip` (21, T4/E4/E5), `emojiFlagValue` (20, S16), `emojiFlagList` (24, E1/S25).
- `size` components: `statusBar` (54), `tabBar` (64), `tabItem` (56), `tabBarInset` (21), `rowMin` (52), `rowHourMin` (58, S22), `rowTallMin` (68), `rowResultMin` (76, S14), `rowDownloadActiveMin` (86, S19), `floatingMapButton` (48, T4/T4S/E3/E5), `textSizeStepper` (52, S2/DGlass), `verseActionButton` (52, S10), `mapPin` (44, S11), `mapCardMin` (104, S11), `userLocationDot` (20, S11), `userLocationBorder` (3, S11), `churchPhotoHeight` (190, T4/T4S/E4), `feastCardWidth` (310, T2/T2E), `emptyCircle` (64, E3/E5/S13B), `dayCellHeight` (46, T2/S27), `dayCircle` (38, T2), `dayCirclePicker` (42, S27), `feastDot` (5, T2), `chapterCell` (48, S8), `chapterRowHeight` (56, S8), `todayTab` ([3, 7], T2), `handle` ([36, 5]), `sliderTrack` (6, E1/S2), `sliderThumb` ([38, 24], E1/S2), `switchTrack` ([51, 31], S13/S18-S20), `switchThumb` (27), `progressBar` (4, S4/S19), `textAreaMin` (150, S28/S30), `nightFooter` (156, S4), `sheetOverlapMin` (28, DESIGN.md), `stepTabIndicator` (2, S4).
- `edge`: `photoWordsHeight` (262, Main/E2/DWord), `feastCardWords` ({height: 112, blurMax: 10}, T2/T2E/S27/DGlass), `readerNavFade` (190, S9/S9D/DGlass), `progressiveBlurMaskStops` (5 bands on all blur boards), `progressiveBlurDivisors` ([16, 8, 4, 2, 1]).

### Build tokens (`build.*`)
- `build.blur`: `glass` (9), `glassSaturateLight` (1.9), `glassSaturateDark` (1.6, T2/T2E/DGlass), `factChip` (12, T4/T4S/E4/S5).
- `build.gap`: `tabIconLabel` (1), `pairTight` (2), `rowAccessory` (6), `chipEmoji` (7), `buttonIcon` (8), `searchIcon` (9), `groupTight` (10), `item` (12), `row` (14).
- `build.padding`: `tabBar` (4), `floatingSheetInset` (8), `chipEmojiLeft` (12), `chipEmojiRight` (16), `groupHorizontal` (18), `chipHorizontal` (18), `buttonHorizontal` (20), `sheetTop` (24), `statTile` ([14, 18, 16, 18]), `textArea` ([14, 18]).
- `build.gradient` (structured `{colors, locations, start, end}`): `buttonMain`, `buttonSecond`, `buttonChosen`, `buttonRoundOnBlack`, `glassLight`, `glassMapCard`, `glassDarkTabBar`, `photoHeroScrim`, `photoHeroWordsFade`, `feastCardFade`, `edgeTabBarLight`, `edgeTabBarDark`, `edgeStatusBarLight`, `edgeTextFadeLight`, `edgeReaderNavFadeLight`, `edgeReaderNavFadeDark`.
- `build.shadow` (structured array of `{x, y, blur, spread, color, inset}`): `buttonMain`, `buttonMainPressed`, `buttonSecond`, `buttonChosen`, `buttonRoundOnBlack`, `glassLight`, `glassDarkTabBar`, `glassDarkPanel`, `searchField`, `floatingButton`, `floatingSheet`, `mapPinChosen`, `userLocationHalo`, `switchThumb`, `sliderThumb`.
- `build.motion` (from `MOTION.md` and `COMPONENTS.md`): `pressResponseMaxMs` (100), `buttonLoadingMs` (200), `copyFeedbackMs` (300), `radioRingMs` (80), `radioDotMs` (180), `checkboxFillMs` (150), `checkboxDrawMs` (350), `sliderGrabMs` (180), `sliderSnapMs` (380), `sliderGrabScale` (1.06), `errorShakeMs` (280), `panelInMs` (400), `panelOutMs` (350), `toastInMs` (350), `toastOutMs` (250), `toastRisePx` (16), `pageSlidePx` (8), `titleRevealRisePx` (12), `foldVelocityPtPerSec` (500), `blurRangePx` ([2, 4]).

### Excluded mock/board chrome (not tokenized)
- DGlass/DWord presentation framing: canvas sizes (`1776`, `1640`, `948`, `1392`), bezel radius (`44`), bezel border (`0 0 0 1px #E5E5EA`), heading sizes (`40`, `30`, `24` board titles), demo card gaps (`72`, `40`, `20`, `18`), enlarged `68px` contrast demo button (`DWord`).
- DGlass explicitly rejected ("No") examples: `rgba(212, 47, 23, 0.45)` see-through button, `rgba(212, 47, 23, 0.32)` red glass, `blur(9px)` without saturate.
- System/placeholder mocks: `S28` keyboard mock (`#D9DADF`, `300px`), `S12`/`S13`/`S13B`/`S28` iOS stack backdrop (`#C9C9CC`), `S11` placeholder map SVG colors (`#F1F1EF`, `#D5E3EA`, `#DDE8D8`), status bar battery icon (`25 x 12`, radius `4`), and `455 ms` Rosary bead motion (P1).

## 2. Check on the known calendar disagreement

- **`DayCell` vs `TimelineRow` today mark (not a conflict between `DESIGN.md`, `COMPONENTS.md`, and `T2`/`T2E`)**:
  - `DESIGN.md` explicitly separates the two surfaces: the **month grid** (`DayCell`) keeps a **red circle** (`38 x 38`, `#D42F17`), and the **timeline** (`TimelineRow`) uses the **red calendar shape** (`TodayMark`, `30 x 30`, two `3 x 7` top tabs, radius `8` body, white `16px` number).
  - `T2` and `T2E` (and `DGlass` phone 2) draw both exactly as `DESIGN.md` states.
- **Actual calendar disagreements found**:
  1. `S27` (and `DGlass` phone 4) still draws an **older pre-timeline agenda** behind the date-picker sheet (no timeline rail, no calendar shape, `Hôm nay 30.12` header in `#FF6A4D`, inline red `Đọc bài` button in row, `350 x 170` feast card), conflicting with `T2`/`T2E` and `DESIGN.md` (`310 x 150` feast card, timeline, chevron, no button in row).
  2. `DayCell` visual circle is `38 x 38` on `T2`/`T2E` vs `42 x 42` on `S27` date picker (both sit inside a `46px` tall grid cell, ~`51px` wide, meeting `>= 44` touch).
  3. The `DESIGN.md` state where another day is picked (black circle on picked day, plain red number on today) is only half drawn: black circle appears on `S27`, plain red number for today is not drawn on any board.

## 3. All other disagreements (locked lines vs boards, and board vs board)

1. **`type.numberPage` (`56 / 64`) never drawn**: `DESIGN.md` and `tokens.json` lock `56 / 64` "on a church page", but `S5` (Một nhà thờ) draws the next Mass time at `28 / 36` (`#D42F17`), matching the church name size.
2. **Dark grey on reader and agenda (`#8A8A90` vs `#98989F`)**: `DESIGN.md` and `tokens.json` lock `textLargeGrey.dark` as `#8A8A90` and `textQuiet.dark` as `#AEAEB2`. `S9D`, `DGlass` (dark reader), and `S27` use `#98989F` for `34px` subtitles and `13px` verse numbers. `#8A8A90` never appears on any drawn board.
3. **Light verse numbers and drop cap (`#6F6F75` vs `#68686D`)**: `DESIGN.md` restricts `#6F6F75` to `28` and up and puts SmallText in `#68686D`. `S1`, `S9`, `S10`, `S23` draw `13px` verse numbers in `#6F6F75`; `S2` draws verse numbers, `68px` drop cap, and `34px` subtitle all in `#68686D`.
4. **Verse highlight yellow near-duplicate**: `tokens.json`, `S1`, `S9`, `S23`, `S29` use `#FFF1A3`; `S2` uses `#FFF0A0`.
5. **HourRow timeline line width**: `DESIGN.md`, `tokens.json`, `T2`, `T2E`, `S26` use `1.5px` line width (`30px` rail, `10px` gap). `S22` (Giờ Kinh) draws `2px` line width (`14px` rail, `14px` gap).
6. **Saved church avatar size**: `DESIGN.md`, `COMPONENTS.md`, `tokens.json`, `T4`, `T4S`, `E4`, `S14` lock `48` in lists; `S15` (Đã lưu) draws `44 x 44`.
7. **Language flag size in lists**: `COMPONENTS.md` (`Row`) says `28`; `DESIGN.md` says `24 to 28`; `E1` and `S25` draw `24px`.
8. **Empty state icon size**: `COMPONENTS.md` (`Empty`) says `icon 64`; `E3`, `E5`, `S13B` draw a `30px` icon inside a `64px` `#F7F7F7` circle.
9. **Reader text panel (`S2` vs `DGlass` dark reader panel)**:
   - Close icon: `22px` (`S2` and all other sheets) vs `16px` (`DGlass`).
   - Big `A` glyph: `27px` (`S2`, `E1`) vs `26px` (`DGlass`).
   - Brightness slider: present on `S2`, missing on `DGlass`.
   - Theme tiles: `S2` uses height `76`, radius `18`, `Aa` `24 / 30`, `2.5px` `#1D1D1F` ring, `#1C1C1E` dark tile; `DGlass` uses padding `14 0`, radius `20`, `Aa` `22 / 28`, `2px` `#FFFFFF` ring, `#000000` dark tile.
10. **Dark glass tab bar (`T2`/`T2E`/`DGlass` vs `DWord`)**:
    - `T2`/`T2E`/`DGlass`: gradient `rgba(44,44,46,.78)` to `rgba(34,34,36,.74)`, `saturate(1.6)`, active tab `rgba(255,255,255,.15)`, shadow alpha `0.4`, two inset highlights (`0.1` ring + `0.22` top bevel).
    - `DWord`: flat `rgba(34,34,36,.76)`, `saturate(1.9)`, active tab `rgba(118,118,128,.36)`, shadow alpha `0.14`, single inset ring `0.12`.
11. **Solid tab icon cutout on dark tab bar**: `ASSETS.md` locks `#2C2C2E`; `DWord` draws `#1C1C1E`.
12. **PhotoHeader backdrop / missing-photo color**: `COMPONENTS.md` says black (`#000000`); `Main`, `E1`, `E2`, `DWord`, `T3`, `S3`, `S5`, `S22`, `DGlass` draw `#1B2430`; `S7` draws `#0B0A09`.
13. **Photo subtitle and scrim near-duplicates**:
    - `light_night` photo subtitle and scrim: `T3` uses `#D5D5DA` and `rgba(0,0,0,.2) -> .6`; `S3` and `S22` use `#DDDDE0` and `rgba(0,0,0,.25) -> .6`.
    - Top status-bar scrims without bottom words: `E1` `rgba(8,12,18,.4) -> 0 (45%)`, `S5` `rgba(8,12,18,.35) -> 0 (40%)`, `S7` `rgba(0,0,0,.45) -> 0 (30%)`.
14. **Slider track and touch height (`E1` vs `S2`)**: `E1` uses `#DCDCE0` track and `44px` touch height; `S2` uses `#EEEEF0` track and `48px` touch height.
15. **Sheet close button fill and grab handle grey near-duplicates**:
    - Close circle: `#F0F0F2` (`S2`, `S10`, `S12`, `S13`, `S13B`, `S28`) vs `rgba(118,118,128,.14)` (`S23` glass, `S27` solid white).
    - Handle grey: `#C9C9CE` (`T2`, `T2E`, `S27` calendar) vs `#C7C7CC` (`S12`, `S13`, `S13B`, `S28` sheets).
16. **White button text on black (`S4`)**: `S4` uses `#000000` on `#FFFFFF`, whereas dark text on white elsewhere is `#1D1D1F`.
17. **Night prayer footer radius (`S4`)**: `32px` top corners vs `28px` on `WhiteSheet`.
18. **Reading text fade height**: `DESIGN.md` and `tokens.json` lock `150` (`S1`, `S21`, stop `88%`); `S9` and `S9D` use `190` (stop `50%`) to clear `ChapterNav`.
19. **Line-height drifts**: locked `body` is `17 / 24`, but single-line rows draw `17 / 22`, timeline rows (`T2`, `S26`) draw `17 / 23`, and `S29`/`S30` draw `17 / 25`. Locked `label` is `15 / 21`, but compact captions (`T2`, `T4`, `S2`, `S5`, `S10`) draw `15 / 20`. Locked `reading` is `21 / 35`, but `S28` note field draws `21 / 33`.
20. **Compact red header button (`S28`)**: `Xong` is drawn as a `44px` flat `#D42F17` pill (`16px` weight 500, no gradient/shadow), while `DESIGN.md` defines main red buttons as `50px` tall.
21. **VerseActions icon size (`S10`)**: `23px` icons inside `52px` buttons, while `COMPONENTS.md` lists `Icon: 22 or 24`.

## 4. Needs James

### Decisions on board/rule conflicts
1. **Words on light red in dark mode (`color.onRed`)**: `#FFFFFF` (2.8:1, fails 4.5:1) vs `#1D1D1F` (5.9:1, proposed on `DWord` Option B) on dark-mode red buttons and dark-mode `TodayMark`.
2. **Church page Mass time size**: `56 / 64` (`DESIGN.md` / `tokens.json` `numberPage`) vs `28 / 36` (`S5`).
3. **Dark large grey and verse numbers**: `#8A8A90` (`DESIGN.md` / `tokens.json`), `#AEAEB2` (`textQuiet.dark`), or `#98989F` (`S9D` / `DGlass`).
4. **Light verse number grey**: `#68686D` (`DESIGN.md` SmallText rule, `S2`) vs `#6F6F75` (`S1`, `S9`, `S10`, `S23`).
5. **Merge near-duplicates?**:
   - Highlight light: `#FFF1A3` (`S1`/`S9`/`S23`/`S29`) vs `#FFF0A0` (`S2`).
   - Grab handles: `#C9C9CE` (`T2`/`T2E`) vs `#C7C7CC` (`S12`/`S13`/`S28`).
   - Slider/progress track light: `#DCDCE0` (`E1`/`S19`) vs `#EEEEF0` (`S2`).
   - `light_night` photo subtitle and scrim: `#DDDDE0` + `0.25..0.6` (`S3`/`S22`) vs `#D5D5DA` + `0.2..0.6` (`T3`).
   - Top-only photo scrims: `E1` (`0.4` to 45%), `S5` (`0.35` to 40%), `S7` (`0.45` to 30%).
   - Photo missing backdrop: `#000000` (`COMPONENTS.md`), `#1B2430` (`Main`/`T3`/`S3`/`S5`/`S22`), `#0B0A09` (`S7`).
   - `HourRow` line width: `1.5px` (`DESIGN.md` / `T2` / `S26`) vs `2px` (`S22`).
   - `S15` saved church avatar: `48px` (`DESIGN.md` / `T4` / `S14`) vs `44px` (`S15`).
   - Language list flag size: `24px` (`E1`/`S25`) vs `28px` (`COMPONENTS.md`).
   - `S10` VerseActions icon size: `23px` (`S10`) vs `22px` or `24px` (`COMPONENTS.md`).
   - `S4` white button text on black: `#000000` (`S4`) vs `#1D1D1F`.
   - `S2` vs `DGlass` dark reader panel differences (close icon `22` vs `16`, big A `27` vs `26`, theme tile radius `18` vs `20`, ring `2.5` vs `2`, dark tile `#1C1C1E` vs `#000000`, brightness slider on dark).
   - Dark glass tab bar: `T2`/`T2E`/`DGlass` gradient + `saturate(1.6)` + `rgba(255,255,255,.15)` active vs `DWord` flat + `saturate(1.9)` + `rgba(118,118,128,.36)` active.
   - Solid tab icon cutout on dark tab bar: `#2C2C2E` (`ASSETS.md`) vs `#1C1C1E` (`DWord`).
   - `S28` compact `44px` flat red `Xong` pill: keep as an approved compact header commit button, or use `50px` / gradient?
   - `S27` agenda background: confirm `T2`/`T2E` timeline supersedes the old pre-timeline agenda drawn behind `S27`.

### Missing dark-mode values and undrawn states (not on any P0 board)
1. **Dark-mode equivalents not drawn**:
   - `color.divider.dark` (light `#E5E5EA`)
   - `color.chipCount.dark` (light `#55555A`)
   - `color.switchOff.dark` (if not pure native)
   - `color.chapterCurrent.dark` (light `#E5E5EA`)
   - `color.floatingActionBg.dark` / `floatingActionText.dark` (T4 `Bản đồ` pill in dark mode)
   - `color.mapPinChosenBg.dark` / `mapPinChosenText.dark` (S11 chosen pin in dark mode)
   - `color.sheetClose.dark` on solid dark sheets (dark glass has `rgba(255,255,255,.14)`)
   - `build.pressedRow`, `build.skeleton`, `build.unavailable` dark-mode colors
   - Dark-mode gradients and shadows for `buttonSecond`, `buttonChosen`, `searchField`, `edgeStatusBar`
2. **Undrawn component states (rules exist, visuals not drawn)**:
   - `FieldError`: which outline icon, icon size, gap, and vertical offset below field (`COMPONENTS.md` + `MOTION.md` give non-red rule and `280 ms` shake only).
   - `Spinner`: stroke width, color on light/red/dark, rotation speed (size inferred as `20` from button icon rule).
   - `Message` (Toast with Hoàn tác): background color (solid or glass), text/action color, height, radius, shadow (`MOTION.md` gives `16px` above tab bar, `5 s`, `350/250 ms` only).
   - `Skeleton`: dark-mode shade and pulse opacity range (`tokens.json` gives `#EDEDEF` light only).
   - `DayCell` `other month` text color and `today` plain-red-number state when another day is selected.
   - `RoundButton` `on` (saved bookmark solid) color on light, dark, and photo.
   - `iOS 18` glass fallback: confirm flat `0.72` / `0.46` (`DESIGN.md` / `DGlass`) vs subtle vertical gradients (`0.74 -> 0.70`, `0.50 -> 0.42`).

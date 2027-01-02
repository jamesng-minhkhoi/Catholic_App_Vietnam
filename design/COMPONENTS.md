# Components

Status: locked by James on 31 December 2026. `../DESIGN.md` wins over this file.

Drawn on the canvas page "4 Parts": https://claude.ai/artifact/AWZ4WKGzB1QupFrqJ1faFT
Values are in `tokens.json`. 

## Small parts

| Part | Size | Variants | States | Notes |
|---|---|---|---|---|
| Button | 50 tall, full pill, side padding 20 | main, second, on black | rest, pressed, focus, unavailable, busy | Icon only when the tap leaves the app. Busy keeps its width and says "Đang gửi" to VoiceOver. Say why when unavailable |
| ChoiceChip | 44 tall | plain, emoji (filters only) | rest, pressed, focus, chosen, unavailable | One chosen per row. Role: radio, or tab when it swaps the content below |
| RoundButton | 44 | light, on black, on photo | rest, pressed, focus, on (saved only) | Always has a spoken name |
| SearchField | 54 tall | Bible, churches | empty, typing, filled, no result | Clear button at the right. Accents optional when searching |
| Row | 52 or more | link, value, choice, language (flag 28 before the name), switch | rest, pressed, focus, chosen, unavailable, loading | Switch is the system one, red when on (`#D42F17`, dark `#FF6A4D`). A chosen radio or checkbox is the same red. A finished download keeps a black check: it is a status, not a choice. It is 31 tall, so the whole row is the tap area |
| Icon | 22 or 24 | outline, solid | off, on | See `icons/` |
| GlassSurface | tab bar, map card, panel, short sheet | iOS 26: real glass. iOS 18: blur 9 with white 72%, map card 46%. Android and Reduce Transparency: solid | light, dark | Rules in `../DESIGN.md` |
| SmallText | 13, 15 or 17 | raised (count, verse), same line (unit) | one look | Rules in `../DESIGN.md` |
| Avatar | 48, 60 | picture, fallback | loaded, missing | Never letters |
| FactChip | 32 tall | distance | one look | Not a button |
| Thumb | 64, corners 14 | feast, saint | loaded; missing is left out | |
| Slider | 44 touch, line 6 | text size, brightness | rest, dragging | Adjustable by VoiceOver in steps |

## Bigger parts

| Part | Made of | States | Used on |
|---|---|---|---|
| PhotoHeader | photo, fade, title | photo, photo missing (black), pulled | Hôm nay, Kinh Thánh, church, prayers |
| WhiteSheet | corners 28, overlap 28 | one look | same pages |
| StatTile | number 44, label | value, red for next Mass, empty | Hôm nay |
| SavedNotice | icon, two lines | no internet, old data | Hôm nay, church |
| MonthGrid | 7 columns, handle | open, folded, dragging | Lịch |
| DayCell | 44 touch | plain, today (red circle), chosen (black circle), great feast (dot), other month | Lịch |
| TimelineRow | date mark, line, small picture and words or a card, chevron when the row opens something | today (red calendar shape), plain, great feast card, no data, last of the month (no line) | Lịch, Tìm ngày lễ |
| HourRow | dot, line, name, time of day | now (red), other | Giờ Kinh |
| ChurchCard | photo, FactChip, avatar, name, time | full, no photo, no time, no distance, loading | Nhà thờ |
| FactLine | icon, value, action at right | value; missing is left out | church page |
| ReadingText | heading, verses | plain, marked verse, chosen verse, text missing | Đọc bài, Kinh Thánh, prayers |
| MapPin | 44 pill with the next Mass time | plain, chosen (black), no time ("Chưa có giờ"), group of several (a count) | Bản đồ |
| MapCard | square photo 64, name, next Mass | one church, none chosen (hidden) | Bản đồ |
| ResultRow | avatar 48, name, next Mass | place, church, no time | search |
| DownloadRow | name, what it is good for, end | done, downloading (bar, stop), waiting for Wi-Fi, failed ("Thử lại"), out of date | downloads |
| ChapterGrid | 5 columns, 48 circle | plain, last read (grey), pressed | Chọn chương |
| VerseActions | sheet, 5 round buttons 52 | one verse, several, already marked, copying not allowed | Đọc bài, Kinh Thánh |
| ChapterNav | two round buttons, chapter name | first, middle, last chapter | Kinh Thánh |
| StepBar | up to 6 parts | done, now, next | Giờ Kinh |
| BeadRing | 10 beads, number | done, now, next, decade finished | Mân Côi |
| Empty | icon 64, two lines, one button | no internet, none found, no location, nothing saved | everywhere |
| Message | one line, action at right | with Hoàn tác | after removing something |
| Skeleton | grey shapes | one pulse | church photos and refresh only |

## Rules for states

- Pressed answers within 100 ms, before any loading.
- Chosen is never colour alone: the button sinks, the icon fills, and VoiceOver says "đã chọn".
- An error is plain words under the field with an outline icon. It is not red: red already means the main action.
- Deleting uses the system alert and its own red.
- Removing a saved item happens at once, with "Hoàn tác". Only clearing all data asks first.
- At 200% text: two buttons side by side stack with the main one on top, tiles stack, rows grow. Nothing is cut.

## From the phone, not built

Tab bar, page push and back, sheets, date picker, switches, alerts, share, Maps, text selection menu, keyboard.

## Added parts (P0)

| Part | Size | Variants | States | Tokens used | Screens used on |
|---|---|---|---|---|---|
| PageFrame | full screen, side margin 16 | light, dark, edge-to-edge photo | default, safe-area inset | `color.page`, `size.sideMargin`, `size.statusBar`, `size.tabBar` | all 34 P0 screens |
| ScrollList | flex 1, bottom inset clears tab bar or CTA | plain, grouped, timeline, sticky top blur | idle, scrolling, refreshing, empty | `color.page`, `size.sideMargin`, `edge.tabBar.height`, `edge.statusBar.height` | T2, T3, T4, T4S, T5, S1, S3, S5, S7, S8, S9, S12-S26, S29, S30 |
| LongTextField | min-height 150 | note (plain on white, 21/33), grouped (radius 20, pad 14x18, 17/25) | empty, focused, filled, error | `color.group`, `color.text`, `color.textQuiet`, `type.reading`, `type.body`, `radius.group`, `size.textAreaMin`, `build.padding.textArea` | S28, S30 |
| FieldError | full width under field, outline icon + plain text | form field | hidden, shown (shakes 280 ms) | `color.text`, `color.textQuiet`, `type.label`, `build.motion.errorShakeMs` | S13, S28, S30 |
| Group | full width, radius 20, side pad 18 | on page, on light glass | rest | `color.group`, `color.glassGroupLight`, `color.divider`, `radius.group`, `build.padding.groupHorizontal` | E1, T3, T5, S3, S7, S12-S20, S22-S25, S30 |
| SoftEdge | height 114 (tabBar), 132 (statusBar), 262 (photoWords), 112 (feastCard), width 56 (rowFade), height 150 or 190 (textFade) | tabBar light/dark, statusBar, photoWords, feastCard, rowFade, textFade light/dark | active, Reduce Transparency (solid page), older Android (fade only) | `edge.*`, `build.gradient.edge*`, `build.gradient.photoHeroWordsFade`, `build.gradient.feastCardFade` | T1, E2, T2, T2E, T3, T4, T4S, T5, E4, E5, S1, S9, S9D, S21, S29 |
| TodayMark | 30 x 30, tabs 3 x 7, body radius 8, number 16 | on dark agenda, on light timeline | today only (fixed size under large text) | `color.red`, `color.onRed`, `type.timelineDay`, `size.todayShape`, `size.todayTab`, `radius.todayBody`, `radius.todayTab` | T2, T2E, S26 |
| MonthBreak | full width, left inset 40 on agenda | agenda (15/20 grey), section (22/30 black) | one look | `color.text`, `color.textQuiet`, `type.label`, `type.section`, `font.sectionTracking`, `size.timelineRail`, `size.timelineGap` | T2, T2E, S26 |
| Spinner | replaces button icon (20), keeps button width | on red, on light, on dark | hidden, spinning (after 300 ms delay) | `size.iconSmall`, `color.onRed`, `color.text`, `build.motion.spinnerDelayMs`, `build.motion.buttonLoadingMs` | S13, S30, loading rows |
| MapCanvas | full screen | interactive map, offline fallback (Empty) | loading, ready, offline | `color.page`, `size.statusBar` | S11 |
| TopBar | top 58, side inset 16, min-height 44 | back only, back + actions, back + SearchField, skip pill, scrolled compact title | rest, scrolled | `size.sideMargin`, `size.roundButton`, `type.body`, `type.label`, `build.gap.groupTight`, `build.gap.item` | E1, E3, T4S, S1-S5, S7-S11, S15-S26, S28, S30 |
| SheetHeader | min-height 44 + handle above | tall sheet (22/30 title), glass panel (17/24 title), with right commit pill | rest | `type.section`, `type.body`, `color.text`, `color.textQuietOnGlass`, `build.gap.item`, `build.gap.row` | S2, S10, S12, S13, S13B, S23, S27, S28 |
| GrabHandle | 36 x 5, radius 3 | calendar fold (button), tall sheet, floating glass sheet | rest, dragging | `size.handle`, `radius.handle`, `color.handleCalendar`, `color.handleSheet`, `color.handleOnGlass` | T2, T2E, S12, S13, S13B, S23, S27, S28 |
| SectionHeading | full width, side margin 4 | large (22/30, optional raised SmallText count), caption (15/21 grey) | one look | `type.section`, `type.label`, `font.sectionTracking`, `color.text`, `color.textQuiet`, `color.textQuietOnGlass` | T5, S12, S13, S14, S15, S23, S24, S26, S28, S29 |
| HelperNote | full width, side margin 4 | on page, on glass | one look | `type.label`, `color.textQuiet`, `color.textQuietOnGlass` | S12, S13, S16, S17, S18, S20, S22, S23, S24, S25, S28, S30 |
| ChipRow | height 44 + pad 2, gap 10 | static, horizontal scroll with rowFade | one chosen per row | `size.chip`, `build.gap.groupTight`, `edge.rowFade` | T3, T4, E4, E5, S1, S23, S26 |
| FloatingMapButton | min-height 48, pill, bottom 100 | dark pill on light list | rest, pressed, focus | `size.floatingMapButton`, `radius.pill`, `color.floatingActionBg`, `color.floatingActionText`, `type.compactButton`, `size.icon`, `build.gap.buttonIcon`, `build.shadow.floatingButton` | T4, T4S |
| HeroContinueRow | full width on PhotoHeader, right 44 white circle | Bible continue, current prayer/hour | rest, pressed, hidden (when nothing read) | `type.name`, `type.label`, `color.onPhoto`, `color.onPhotoSubtitle`, `size.roundButton`, `size.icon`, `font.titleTracking` | T3, S3, S22 |
| FeastCard | 310 x 150, radius 20 | great feast painting | rest, pressed | `size.feastCardWidth`, `size.feastCard`, `radius.photo`, `type.cardTitle`, `type.label`, `color.onPhoto`, `color.onPhotoSubtitle`, `edge.feastCardWords`, `build.gradient.feastCardFade` | T2, T2E |
| TextSizeStepper | height 52, pill, 2 halves + 1px divider | on light glass, on dark glass | rest, pressed, min/max limit | `size.textSizeStepper`, `radius.pill`, `type.body`, `type.textSizeLargeGlyph`, `color.timelineLine`, `color.glassStepperDark`, `color.glassDividerDark` | S2, dark reader panel |
| ThemePicker | 2-column grid, gap 10 | light/dark preview tiles | light chosen, dark chosen | `color.page`, `color.group`, `color.text`, `type.label`, `build.gap.groupTight` | S2, dark reader panel |
| FontPreviewCard | full width, radius 20, pad 18 | sample sentence + A/Slider/A | live preview | `color.group`, `radius.group`, `type.reading`, `type.body`, `type.textSizeLargeGlyph`, `build.gap.item` | E1 |
| VerseResultRow | vertical pad 12, bottom divider | Bible verse match, note match | rest, pressed | `type.body`, `color.text`, `color.textQuiet`, `color.highlight`, `color.divider` | S29 |
| StepTabs | min-height 44, 4 tabs, 2px underline | dark night prayer | active, inactive | `size.touchMin`, `size.stepTabIndicator`, `type.chip`, `color.text.dark`, `color.textQuiet.dark`, `build.motion.fastMs` | S4 |
| NightPrayerFooter | height 156, top radius 32, pad 20x24 | dark prayer panel | step 1..N, last step | `size.nightFooter`, `radius.nightFooter`, `color.group.dark`, `color.text.dark`, `color.textQuiet.dark`, `color.buttonOnBlackBg`, `color.buttonOnBlackText` | S4 |
| ProgressBar | height 4, radius 2 | determinate download | 0..100% | `size.progressBar`, `radius.progressBar`, `color.trackOff`, `color.trackFill`, `build.motion.slowMs` | S19 |
| RadioMark | 24 x 24 circle | radio choice (red when on), status done (black check on S19) | off, on | `size.iconLarge`, `color.red`, `color.onRed`, `color.iconMuted`, `color.text`, `build.motion.radioRingMs`, `build.motion.radioDotMs` | E1, S17, S19, S25, S30 |
| UserLocationDot | 20 x 20 circle, 3px border, 8px halo | system blue on map | shown, hidden (no location) | `size.userLocationDot`, `size.userLocationBorder`, `color.userLocation`, `color.userLocationHalo`, `build.shadow.userLocationHalo` | S11 |
| TextLinkButton | min-height 48, full width centered | secondary text action | rest, pressed, focus | `size.floatingMapButton`, `type.body`, `color.text` | E3, E5 |
| ActionPair | full width, 2 equal buttons, gap 10 or 12 | second left + main right (stacks main on top at 200% text) | rest | `size.button`, `build.gap.groupTight`, `build.gap.item` | S5, S7, S27 |

## Tokens and screens for locked parts

Owner-approved primary CTA rule (2027-01-02): enabled Button main/welcome labels remain white in both themes using the existing onRed light and text dark tokens. No screen-specific overrides or additional variants.

| Part | Tokens used | Screens used on |
|---|---|---|
| Button | `size.button`, `radius.pill`, `type.button`, `type.compactButton`, `color.red`, `color.onRed`, `color.text`, `color.buttonOnBlackBg`, `color.buttonOnBlackText`, `color.buttonMainPressed`, `build.gradient.buttonMain`, `build.gradient.buttonSecond`, `build.shadow.buttonMain`, `build.shadow.buttonMainPressed`, `build.shadow.buttonSecond`, `build.unavailable`, `build.focusRing`, `build.padding.buttonHorizontal`, `build.gap.buttonIcon`, `size.iconSmall`, `build.motion.pressMs`, `build.motion.releaseMs`, `build.motion.pressScale` | E1, E2, E3, E4, E5, T1, S4, S5, S7, S8, S13, S13B, S19, S23, S27, S28, S30 |
| ChoiceChip | `size.chip`, `radius.pill`, `type.chip`, `color.text`, `color.chipCount`, `size.emojiChip`, `build.gradient.buttonSecond`, `build.gradient.buttonChosen`, `build.shadow.buttonSecond`, `build.shadow.buttonChosen`, `build.padding.chipHorizontal`, `build.padding.chipEmojiLeft`, `build.padding.chipEmojiRight`, `build.gap.chipEmoji`, `build.motion.pressScale` | T3, T4, E4, E5, S1, S23, S26 |
| RoundButton | `size.roundButton`, `size.verseActionButton`, `radius.circle`, `color.text`, `color.roundButtonDark`, `color.sheetClose`, `color.glassControlLight`, `color.glassControlDark`, `size.icon`, `size.iconSmall`, `build.gradient.buttonSecond`, `build.gradient.buttonRoundOnBlack`, `build.shadow.buttonSecond`, `build.shadow.buttonRoundOnBlack`, `build.motion.roundPressScale` | E3, T2, T2E, T3, S1-S5, S7-S13, S13B, S15-S28, S30 |
| SearchField | `size.search`, `radius.pill`, `color.page`, `color.text`, `type.body`, `size.iconSmall`, `size.iconClear`, `size.touchMin`, `build.gap.searchIcon`, `build.shadow.searchField`, `build.motion.slowMs` | T3, T4, E4, E5, S11, S12, S14, S17, S26, S29 |
| Row | `size.rowMin`, `size.rowTallMin`, `type.body`, `type.label`, `color.text`, `color.textQuiet`, `color.textQuietOnGlass`, `color.divider`, `color.iconMuted`, `color.red`, `color.switchOff`, `size.iconLarge`, `size.icon`, `size.iconChevron`, `size.emojiFlagList`, `size.emojiFlagValue`, `size.switchTrack`, `size.switchThumb`, `build.shadow.switchThumb`, `build.pressedRow`, `build.gap.row`, `build.gap.rowAccessory` | E1, T3, T5, S3, S7, S12, S13, S13B, S14, S15, S16, S17, S18, S19, S20, S22, S23, S24, S25, S30 |
| Icon | `size.iconChevron`, `size.iconFactChip`, `size.iconClear`, `size.iconSmall`, `size.icon`, `size.iconVerseAction`, `size.iconLarge`, `size.iconTab`, `size.iconEmpty`, `size.iconNoPhoto`, `size.iconStroke`, `size.iconStrokeLightGlyph`, `color.tabIconCutoutDark` | all 34 P0 screens |
| GlassSurface | `color.textOnGlass`, `color.textQuietOnGlass`, `color.glassFallback`, `color.glassMapCardFallback`, `radius.group`, `radius.floatingSheet`, `radius.pill`, `build.blur.glass`, `build.blur.glassSaturateLight`, `build.blur.glassSaturateDark`, `build.gradient.glassLight`, `build.gradient.glassMapCard`, `build.gradient.glassDarkTabBar`, `build.shadow.glassLight`, `build.shadow.glassDarkTabBar`, `build.shadow.glassDarkPanel` | T1-T5, E2, E4, E5, S2, S10, S11, S14, S23, S29 |
| SmallText | `type.small`, `type.label`, `type.body`, `color.textQuiet`, `color.chipCount` | T3, S1, S2, S8, S9, S9D, S10, S19, S23, S29 |
| Avatar | `size.avatar`, `size.avatarPage`, `radius.circle`, `color.group`, `color.textQuiet`, `size.iconLarge` | T4, T4S, E4, S5, S14, S15 |
| FactChip | `size.factChip`, `radius.pill`, `color.factChipBg`, `color.onPhoto`, `type.label`, `size.iconFactChip`, `build.blur.factChip`, `build.gap.rowAccessory` | T4, T4S, E4, S5 |
| Thumb | `size.thumb`, `radius.thumb` | T2, T2E, S11, S26 |
| Slider | `size.touchMin`, `size.sliderTrack`, `size.sliderThumb`, `radius.handle`, `radius.pill`, `color.trackOff`, `color.trackFill`, `color.page`, `build.shadow.sliderThumb`, `build.motion.sliderGrabMs`, `build.motion.sliderSnapMs`, `build.motion.sliderGrabScale` | E1, S2 |
| PhotoHeader | `color.photoBackdrop`, `color.onPhoto`, `color.onPhotoSecondary`, `color.onPhotoMeta`, `color.onPhotoSubtitle`, `type.title`, `type.label`, `build.gradient.photoHeroScrim`, `build.gradient.photoHeroWordsFade`, `edge.photoWords`, `edge.photoWordsHeight` | T1, E1, E2, T3, S3, S5, S7, S22 |
| WhiteSheet | `color.page`, `radius.sheet`, `size.sheetOverlapMin`, `size.sideMargin`, `build.padding.sheetTop` | T1, E1, E2, T3, S3, S5, S7, S22 |
| StatTile | `color.group`, `color.text`, `color.red`, `color.textQuiet`, `radius.group`, `type.number`, `type.label`, `font.numberTracking`, `build.padding.statTile`, `build.gap.pairTight`, `build.gap.groupTight` | T1, E2 |
| SavedNotice | `color.group`, `color.text`, `color.textQuiet`, `radius.group`, `size.rowTallMin`, `size.icon`, `type.body`, `type.label`, `build.gap.row`, `build.motion.resizeMs` | E2, S5 |
| MonthGrid | `type.title`, `type.small`, `color.text`, `color.textLargeGrey`, `color.textQuiet`, `size.roundButton`, `size.handle`, `build.motion.resizeMs`, `build.motion.foldVelocityPtPerSec` | T2, T2E, S27 |
| DayCell | `size.dayCellHeight`, `size.dayCircle`, `size.dayCirclePicker`, `size.feastDot`, `radius.circle`, `type.calendarDay`, `color.text`, `color.red`, `color.onRed` | T2, T2E, S27 |
| TimelineRow | `size.timelineRail`, `size.timelineGap`, `size.timelineLine`, `radius.timelineLine`, `color.timelineLine`, `color.text`, `color.textQuiet`, `type.small`, `type.timelineDay`, `type.body`, `type.label`, `size.thumb`, `size.iconChevron`, `color.iconMuted` | T2, T2E, S26 |
| HourRow | `size.rowHourMin`, `size.hourDot`, `size.hourDotNow`, `color.red`, `color.iconMuted`, `color.timelineLine`, `color.text`, `color.textQuiet`, `type.body`, `size.iconChevron`, `build.gap.row` | S22 |
| ChurchCard | `size.churchPhotoHeight`, `radius.photo`, `color.group`, `color.text`, `color.textQuiet`, `color.red`, `size.avatar`, `size.iconNoPhoto`, `type.cardTitle`, `type.label`, `font.cardTitleTracking`, `build.gap.item` | T4, T4S, E4 |
| FactLine | `size.touchMin`, `size.icon`, `size.iconChevron`, `color.text`, `color.textQuiet`, `type.body`, `type.label`, `build.gap.row` | S5, S7 |
| ReadingText | `type.reading`, `type.dropCap`, `type.small`, `type.label`, `font.dropCapTracking`, `color.text`, `color.textQuiet`, `color.textLargeGrey`, `color.highlight` | S1, S2, S4, S9, S9D, S10, S21, S23 |
| MapPin | `size.mapPin`, `radius.pill`, `type.body`, `color.text`, `color.mapPinChosenBg`, `color.mapPinChosenText`, `build.gradient.buttonSecond`, `build.shadow.buttonSecond`, `build.shadow.mapPinChosen` | S11 |
| MapCard | `size.mapCardMin`, `size.thumb`, `radius.group`, `radius.thumb`, `type.cardTitle`, `type.label`, `color.text`, `color.textQuietOnGlass`, `color.red`, `build.gradient.glassMapCard`, `build.shadow.glassLight`, `build.blur.glass`, `build.gap.row` | S11 |
| ResultRow | `size.rowResultMin`, `size.avatar`, `type.body`, `type.label`, `color.text`, `color.textQuiet`, `color.red`, `color.divider`, `build.gap.item` | S14 |
| DownloadRow | `size.rowTallMin`, `size.rowDownloadActiveMin`, `type.body`, `type.label`, `color.text`, `color.textQuiet`, `size.progressBar`, `size.iconSmall`, `size.iconLarge`, `build.gap.row` | S19 |
| ChapterGrid | `size.chapterCell`, `size.chapterRowHeight`, `radius.circle`, `type.section`, `font.cardTitleTracking`, `color.text`, `color.chapterCurrent` | S8 |
| VerseActions | `radius.floatingSheet`, `size.verseActionButton`, `size.iconVerseAction`, `type.body`, `type.label`, `color.text`, `color.textQuietOnGlass`, `build.gradient.glassLight`, `build.shadow.glassLight`, `build.motion.panelInMs`, `build.motion.panelOutMs`, `build.motion.copyFeedbackMs` | S10 |
| ChapterNav | `size.roundButton`, `size.touchMin`, `size.icon`, `type.body`, `color.text`, `build.gradient.buttonSecond`, `build.gradient.buttonRoundOnBlack`, `build.motion.fastMs`, `build.motion.pageSlidePx` | S9, S9D |
| StepBar | `size.progressBar`, `radius.progressBar`, `color.trackFill.dark`, `color.trackOff.dark`, `build.gap.rowAccessory` | S4 |
| Empty | `size.emptyCircle`, `size.iconEmpty`, `radius.circle`, `color.group`, `color.text`, `color.textQuiet`, `color.textLargeGrey`, `type.name`, `font.titleTracking`, `build.motion.verySlowMs`, `build.motion.staggerMs`, `build.motion.titleRevealRisePx` | E3, E5, S13B, S15, search empty |
| Message | `type.label`, `color.text`, `build.motion.toastInMs`, `build.motion.toastOutMs`, `build.motion.toastRisePx`, `build.motion.messageMs` | S15, S19, S20, after removals |
| Skeleton | `build.skeleton`, `radius.photo`, `radius.group`, `build.motion.slowMs` | T4, church photos and refresh |

## Layer

One name per P0 part. `BeadRing` (S6) is P1 and omitted here.

### Primitives (wrap raw React Native)

- `WelcomeFrame` (Haven V10, first launch only)
- `AppText`
- `Avatar`
- `Button`
- `ChoiceChip`
- `DateWheel`
- `FactChip`
- `FieldError`
- `GlassSurface`
- `GrabHandle`
- `Group`
- `HelperNote`
- `Icon`
- `LongTextField`
- `MapCanvas`
- `PageFrame`
- `ProgressBar`
- Session-local `useGuideFlow` hook (ephemeral, opt-in tutorial state; no automatic welcome flow)
- `GuideHighlight` (paired 2/2.5 pt focus outline, decorative and pointer-transparent)
- `GuideCoach` (positioned GuidePanel, 10% dim on screen; step 3 inline above actual controls; large-text step 1 appears at top, actual scroll target stays reachable; wrong tab dismisses)
- `GuidePanel` (approved glass tutorial card, section/body/label hierarchy, 44 pt close, large text reflow inside tinted blur fallback; omit duplicate heading for large text, pinned completion CTA; uses GuideProgress)
- Guide tab cue: a decorative downward indicator at the expected named tab in the standard five-tab iOS portrait layout; no tap interception, no guessed highlight for Android/large text/tablets.
- `GuideProgress` (approved V5-B: six determinate segments, 52 pt / 96 pt large text, 4 pt stroke, trackFill/trackOff, one accessible progressbar with fraction and completion check)
- `RadioMark`
- `RoundButton`
- `ScrollList`
- `SearchField`
- `SectionHeading`
- `Photo`
- `Press`
- `Sheet`
- `Skeleton`
- `Slider`
- `SmallText`
- `SoftEdge`
- `Spinner`
- `Stack`
- `Switch`
- `TabBar`
- `Thumb`
- `TodayMark`
- `UserLocationDot`

### Shared components (built from primitives)

- `WelcomeDemo` (Haven V10, local examples only)

- `ActionPair`
- `ChapterGrid`
- `ChapterNav`
- `ChipRow`
- `ChurchCard`
- `ChurchDirectoryGrid` (owner-approved C4, 2 January 2027)
- `DayCell`
- `DownloadRow`
- `Empty`
- `FactLine`
- `FeastCard`
- `FloatingMapButton`
- `FontPreviewCard`
- `HeroContinueRow`
- `HourRow`
- `MapCard`
- `MapPin`
- `Message`
- `MonthBreak`
- `MonthGrid`
- `NightPrayerFooter`
- `PhotoHeader`
- `ReadAloudStart` (approved read-aloud ready state)
- `ReadAloudPlayer` (approved read-aloud playing/paused states)
- `ReadingText`
- `ResultRow`
- `Row`
- `SavedNotice`
- `SheetHeader`
- `StatTile`
- `StepBar`
- `StepTabs`
- `TextSizeStepper`
- `ThemePicker`
- `TimelineRow`
- `TopBar`
- `VerseActions`
- `VerseResultRow`
- `WhiteSheet`

### Base primitives

| Part | Job | Accepts | Never accepts |
|---|---|---|---|
| AppText | All words. Grows to 200% and beyond, never cut | `type` and `tone` token names, `align`, `lines` (only where a rule allows) | size, colour, style |
| Stack | Rows and columns | `direction`, `gap`, `pad`, `align`, `justify`, `wrap` as token names | numbers, colour, style |
| Press | Every tap: pressed look, 44 minimum, spoken name | `label`, `role`, `state`, `onPress`, `scale` token | style |
| Photo | Pictures, with the missing-photo look | `source`, `shape` token, `label` | style |
| Sheet | The phone's own sheet with corner and handle rules | `size` (short, tall), `material` (glass, solid) | style |
| Switch, DateWheel, TabBar | The phone's own parts with our red | value, label, change | style |

`TextLinkButton` is `Button` with the variant `text`.

## Owner-approved C4 Church Finder (2 Jan 2027)
| Part | Made of | States | Used on |
|---|---|---|---|
| ChurchDirectoryGrid | Original C4 pointed arch photo geometry and exact frame asset; existing Stack, AppText, RaisedSurface and ScrollList; 12pt column gap | Two columns, one at large text; absent real photo omitted; no duplicate avatar | directory and search |

### Read-aloud controls (`read-aloud-controls.tsx`)

Owner-approved read-aloud artifact: after reader heading, one full-width red Button with white speaker icon and label. During speech, replace it (and applicable reader footer) with floating GlassSurface panel: verse/part and count, round stop icon, red Pause/Continue Button, compact rate circle; at 200% use stacked labelled controls, no clipped text. Reuse Button, RoundButton, Stack, GlassSurface, AppText, Press and existing tokens. Stop when leaving the reader, keep current verse when paused, underline it without automatic accessibility announcements. Approved icon roles speaker, stop, pause, play are functional additions to existing Icon primitive, not new visual variants.

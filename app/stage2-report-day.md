# Stage 2 day screens

## What works and what remains

- **Hôm nay** uses Vietnam time and the first saved church still in the pack. The sample for December 30 gives January 1 as the next great feast, so the tile differs from January 3 in T1. The search covers this year and next. With no future great feast the tile is omitted. Pull to refresh reloads the local day and keeps the last valid record on failure. There is no pack updater here.
- **F-01 fixed in code** DataProvider supplies expo-network by default. useDaily subscribes before reading the initial snapshot, ignores a stale snapshot after an event and removes the subscription on unmount. Only offline shows the E2 calendar pack notice. Tests inject a fake service and mock native snapshots and events.
- **F-02 fixed in code** The hero uses a 492-point minimum with 36 points under the sheet. The default header retains its previous minimum and the church variant uses 190. The scroll offset drives photo stretch and caption opacity. Reduced motion disables stretch. The bundled photos stand in for the sample asset names.
- **Lịch** uses a Monday-first grid. Month arrows move to the adjacent boundary day. The selected day starts a new virtualized list through the end of the next month. Selecting the same date also resets the list. Folded weeks include adjacent dates. The title uses an 18-point rotated chevron and opens /pick-date. The fold hook calls the light haptic on settlement. Each row, including a missing day or feast, opens readings. Missing days have one line and no separate source control. The existing native tab bar still follows system appearance. A calendar-specific dark tab bar remains unimplemented.
- **F-03 fixed** Today keeps its selected accessibility state with the red circle. Choosing another date leaves the number red.
- **Đọc bài** uses the supplied sample paragraphs and highlights. The psalm response retains its Đ marker. Verse actions receive date, part ID, reading reference and verse marker separately. The source row opens the source sheet even for unlicensed text. A missing date keeps Back available and falls back to / without history.
- **F-04 fixed** The reader bar uses the parent page margin once. Text follows system scaling. No separate preferences repository is available. Reading bookmarks extend the sample saved snapshot with readingIds through the hook since the contract has no reading collection. They survive reopening within the provider, with no durable storage or saved-list integration. The other destination screens remain outside scope.

## Day layout regression checks

- Vietnamese is the launch default even without a locale provider. Only an explicit English preference selects English.
- The 390-point layout below assumes standard text and a safe top no taller than the drawn 54-point status area for calendar and readings. Taller insets take precedence.
- **T1** The sheet starts at 492 − 36 = 456. The meta starts at 456 − 25 − 21 = 410. Three 44-point lines and a 6-point gap put the title at 272. Longer text expands the photo. Both tile surfaces grow inside the same stretched row.
- **T2** The old layout included a wrapped chevron, uniform 12-point gaps, 4 extra points per week interval and the entire 44-point handle above the agenda. The new five-week edge is 62 + 44 + 14 + 18 + 4 + 230 + 30 = 402. The final 14 points of the handle hit area share the agenda background. The first row follows 2 points later at 418.
- **S1** Controls start at 54 + 4 = 58. Chips start at 54 + 52 + 16 = 122. The scroller reserves shadow space to both screen edges and 28 points below the chips. The reference gap is 18.
- **Right controls** The simulator overlay obscures their locations. Tests check both buttons and the flexible space before them. Hanken Grotesk regular advances with title tracking give about 208 points for the Vietnamese month and year. The arrow gap, icon and actions add 118, leaving about 32 of 358 including the word space in the title estimate. The reader has three 44-point controls, two 10-point gaps and an 8-point action gap, leaving 198 for the spacer. Only the shadow viewport extends into the side margins.

## Simulator follow-up

1. Only the agenda today shape and its digits return to system mode. Tests cover both palettes and the adjacent dark title.
2. The standard 38-point circle stays centered within 46. The dot overlaps by its own 5-point height. The title now contains a word space, with 4 points before the arrow.
3. No focal metadata was present in the tokens or sample days. The churchField variant uses the supplied E2 rectangle as percentages of 390 × 492. Only the Christmas field stand-in gets this crop. Other assets keep cover.
4. E2 already had 14/18/16/18 padding and 44/50 type. Half the line leading moves the number down 3 points without moving the label or changing tile height.
5. RoundButton uses the existing localized previewGlyph for the text-size action. The requested 16 points take precedence over 17 in S1.html.
6. Group and a tall link Row provide the 20-point radius, 68-point minimum, info icon and chevron.
7. The response uses small type and the numeric verse prefix’s narrow no-break space. Line splitting counts that space.
8. Large text skips opening measurement and rendering. The first spoken verse value includes the chapter.
9. Empty provides the missing-reading title and Back action with the existing home fallback.
10. See F-01 for native connectivity and fake service coverage.

## Evidence and limits

Compared the three supplied simulator captures with T1, T2 and S1 and checked E2, T2 and S1 source dimensions. Tests use sample repositories, mocked navigation and native effects. No app launch or device validation. Pixel matching, photo contrast, actual 200% layout on narrow displays, tab reselect events, hardware back, touch bounds, physical drag and haptic timing, VoiceOver and TalkBack remain unverified. The Expo CLI lookup returned ENOTCACHED in offline mode. Used installed package declarations and source. No installs or Git writes.

## Parallel checks

| Command | Result |
| --- | --- |
| npx tsc --noEmit | PASS, exit 0 |
| npm run -s lint | PASS, exit 0 |
| npx jest | PASS, 482 tests in 86 suites, 0 snapshots |
| npm run -s check:copies | PASS, 0 clones |
| npm run -s check:words | PASS, 286 matching keys |

The earlier layer check was not repeated in this five-command run. It reported three orphan files, src/services/brightness.ts, src/services/downloads.ts and src/services/reminders.ts. They are outside the editable scope. No unrelated service imports were added to silence the check.

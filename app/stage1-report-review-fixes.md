# Stage 1 review fixes

| Item | Implementation and regression coverage |
| --- | --- |
| 1 | FoldCalendar uses one token-derived stride for clipping, translation and pan travel. Tests check first layout and month changes across four, five and six weeks at both text sizes. |
| 2 | S17 and S25 show a white check on solid red. The empty mark keeps the grey ring. |
| 3 | Slider snapping retains the minimum's precision and clamps after rounding. Touch coordinates use thumb centres. |
| 4 | Read-only search hides clear. Clearing immediately updates the controlled value and fades the previous words sideways over 400 ms. Reduced motion skips the transition. |
| 5 | The label stays for the 300 ms delay. Set completed after successful work to show the check. Ending busy alone also covers cancellation and failure. |
| 6 | Large days reserve 48 + 2 + 5 points, including unmarked days. Current chapters expose selected. The old undefined assertion now requires true. |
| 7 | Downloading requires stopLabel. Waiting and outdated require statusLabel. The examples in src/dev/parts-sections/rows-2-section.tsx at lines 15 and 18 need those status labels. |
| 8 | Reduced presses use pressedRow and clear on release. |
| 9 | Empty slots hold the remaining chapter columns. |
| 10 | Pass scrollOffset as a shared value. Negative offsets extend the photo unless motion is reduced. Positive offsets reveal the small title over the header height. Padding is fixed. |
| 11 | Message enters for 350 ms, holds for 5 s, exits for 250 ms and calls onDismiss after completion. Reduced motion fades in place. |
| 12 | One indicator follows measured tab bounds over 250 ms or moves immediately with reduced motion. |
| 13 | Progress uses 400 ms even with reduced motion. |

Tests exercise component output and mocked animation calls. Native rendering and gesture feel remain unverified. No app launch. The cached Expo CLI attempted a docs sync and DNS failed. Installed package declarations were available locally.

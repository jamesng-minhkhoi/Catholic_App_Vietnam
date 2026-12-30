# Motion

Status: locked by James on 31 December 2026. `../DESIGN.md` wins over this file.

Motion explains what just happened. If it explains nothing, leave it out. Words people are reading never move.

James's rule, 31 December 2026: reuse the Essentials from https://transitions.dev/. The list below is approved.

## How to use them

- Take the numbers and the feel as they are. Do not retune them.
- They are written in CSS for the web. In Expo, rebuild the same behaviour with Reanimated.
- 13 of the 19 used here are in the installed `transitions-dev` skill, with full files. Button press, Button loading, Radio, Magnetic slider, Progress bar and Copy to clipboard are only on the site, where their values were read on 31 December 2026.
- 16 of the 19 are in the Essential category. Texts reveal, Input clear and Number subtle change are free ones from other categories.
- Free to use inside the app. Do not publish the collection itself. Skip anything marked Pro.
- The originals also blur a little (2 to 4 px). Keep it on iPhone if it stays smooth, drop it on Android. Fade and size carry the effect.
- Pages, sheets, tabs, menus, alerts, switches and back stay the phone's own.

## Shared values

| Name | Value |
|---|---|
| press, release | 80, 150 ms |
| quick | 150 ms |
| fast | 250 ms |
| medium | 350 ms |
| slow | 400 ms |
| very slow | 500 ms |
| main curve | cubic-bezier(0.22, 1, 0.36, 1) |
| swap curve | ease-in-out |
| step apart | 40 ms |

- A new tap or drag takes over at once. Motion never blocks the next tap.
- Words being read never move. Only a change of page moves them.
- No bounce in Scripture, prayers or the rosary. Bounce in the originals stays elsewhere: Success check, Radio, Magnetic slider.

## Not used

Notification badge, like button, number drum, counters, confetti, shimmer text, card tilt, anything on hover, AI states, dot loader. They ask for attention, or need a mouse.

## Screens

| Moment | What happens | Time (ms) | From transitions.dev | Reduce Motion |
|---|---|---|---|---|
| Change tab, open a page, go back, open a sheet | The phone’s own motion | system | Phone | System |
| Church card to its page | The same photo grows from the card to the top | system zoom | Phone | Plain push |
| Next chapter, next part of a prayer | Old page leaves 8 one way, new one arrives | 250 | Page side-by-side | Fade only |
| First open, Kinh Tối, empty screens | Lines of the title rise 12, one after the other | 500, 40 apart | Texts reveal | Fade only |
| Verse actions appear | Panel slides up while the page stays usable | 400 in, 350 out | Panel reveal | Fade only |

## Buttons and choices

| Moment | What happens | Time (ms) | From transitions.dev | Reduce Motion |
|---|---|---|---|---|
| Press any button, chip or card | Shrinks to 97%, round ones to 95% | 80 in, 150 out | Button press | Colour only |
| Send | Label turns into a spinner after 300 ms, then a check | 200 | Button loading | Fade only |
| Save, highlight | Outline icon turns solid | 250 | Icon swap | Instant |
| Copy a verse | Copy icon turns into a check | 300 | Copy to clipboard | Instant |
| Choose a language or bản dịch | Ring fills, then the dot | 80, then 180 | Radio | Instant |
| Parts of Kinh Tối | The line slides to the chosen part | 250 | Tabs sliding | Instant |
| Finish a prayer | Circle fills, then the check draws itself | 150, then 350 | Checkbox check | Instant |

## Following the finger

| Moment | What happens | Time (ms) | From transitions.dev | Reduce Motion |
|---|---|---|---|---|
| Text size | Thumb grows to 106%, then snaps to the step | 180 grab, 380 snap | Magnetic slider | No growth |
| Fold the month | Follows the finger, then closes to one week | 300 to settle | Card resize | Snaps |
| Pull a page with a photo, scroll under the title | Photo grows; small title fades in with the scroll | follows scroll | Phone | Photo stays still |

## Status

| Moment | What happens | Time (ms) | From transitions.dev | Reduce Motion |
|---|---|---|---|---|
| Next bead | Number changes with a small soft move. Each tap counts | 455 | Number subtle change | Instant |
| Photos loading | Grey shape pulses once, then the photo fades in | 400 | Skeleton reveal | Fade only |
| No internet notice | Opens its space, page does not jump | 300 | Card resize | Instant |
| Downloading | Bar fills to the real amount | 400 | Progress bar | Same |
| Removed, with Hoàn tác | Rises 16 above the tab bar, stays 5 s | 350 in, 250 out | Toast | Fade only |
| Report sent | Check turns in and draws itself | 500 | Success check | Fade only |
| Something missing in a form | Field shakes once, plain words stay below | 280 | Error state shake | Words only |
| Clear the search | Words fade away to the side | 400 | Input clear | Instant |

## Fold the month: full contract

| Part | Decision |
|---|---|
| Starts | Drag the handle, or drag the white calendar area up or down |
| Moves | Rows above and below the chosen week close; the black agenda follows the finger |
| Stays | Weekday names and the chosen day |
| Settles | Card resize: 300 ms, main curve |
| Finishes | Past half way, or faster than 500 pt/s in that direction |
| Cancels | Returns to where it was |
| Past the end | Resists, then returns |
| Conflict | The agenda list owns vertical scroll. It never folds the month by itself |
| Without a drag | Tap the handle. It is a button: "Thu gọn lịch" or "Mở cả tháng" |
| Feedback | One light tap when it settles |

## Rosary: full contract

| Part | Decision |
|---|---|
| Starts | Tap anywhere in the ring |
| Result | One bead forward, spoken as "Kính Mừng 5 trên 10" |
| Undo | "Lùi một hạt". No limit |
| Leaving | The place is kept. Coming back offers "Tiếp tục" |
| Fast taps | Each one counts. The animation never blocks the next tap |
| Locked phone | Screen stays awake while praying. Setting, on by default |

## Touch feedback

Light: save, bead, size step, fold. Medium: the tenth bead. None on buttons, tabs, scrolling or errors. Follows the phone's own setting.

## Check on a real phone

Fold and unfold ten times while scrolling, tap beads quickly, open and close a sheet halfway, then repeat with Reduce Motion on and on an older Android phone.

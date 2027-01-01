# Design rules

Colour A1 and font 2 locked by James on 31 December 2026. At James's request: buttons, corners and emoji follow Airbnb; hierarchy follows reception.sh; tab icons Tiimo; the split calendar Fantastical; the reading panel Apple Books; verse text YouVersion; night prayer Lectio 365; edge to edge photos AllTrails and Thông Tin Công Giáo.
Canvas: https://claude.ai/artifact/AWZ4WKGzB1QupFrqJ1faFT
Where this differs from `Catholic_App_Vietnam_Handoff_v2/03_VISUAL_DIRECTIONS.md`, this file wins.

For building, approved by James on 31 December 2026 unless marked proposed:

| File | Holds |
|---|---|
| `design/SCREENS.md` | Every screen, how it opens, back, empty and offline states |
| `design/COMPONENTS.md` | Parts, sizes and states |
| `design/MOTION.md` | Transitions, gestures, touch feedback, Reduce Motion |
| `design/ASSETS.md` | Icons, pictures, fonts, content permissions |
| `design/tokens.json` | All values for code |
| `design/icons/` | Icon files |
| `design/assets/` | Feast paintings, season stand-ins, app icon, credits |
| `design/ref/` | Pictures of designed screens to compare the build with |
| `app/` | The small working version |

## Colour

| Role | Light | Dark |
|---|---|---|
| Red | `#D42F17` | `#FF6A4D` |
| Text | `#1D1D1F` | `#FFFFFF` |
| Quiet text | `#68686D` | `#AEAEB2` |
| Large grey text, 28 and up only | `#6F6F75` | `#8A8A90` |
| Group and card | `#F7F7F7` | `#1C1C1E` |
| Page | `#FFFFFF` | `#000000` |

- Red only on the main button, the next Mass time, now (today, the prayer for this hour), switches and checkboxes when on, and the logo dot.
- The tab bar, icons, titles and links stay neutral. No tinted cards.
- Vestment colour is always written in words. A chasuble may sit beside it. Its detailed Y band is an exception to the 2 pt stroke rule (outline/band 1.6/1.4 pt, or 2/1.8 pt at large text).
- Text contrast is 4.5:1 or more; 3:1 or more for the large grey.

## White and dark

James's rule: not every screen shares one palette, and dark suits some of them.

- White `#FFFFFF` is the default.
- Dark `#000000` is for some moments. Text `#FFFFFF`, quiet text `#AEAEB2`, panels `#1C1C1E`, round buttons `#2C2C2E`.
- Locked by James on 31 December 2026: dark is used in three places, the agenda under the calendar, night prayer and the rosary.
- No other page colours. Colour comes from photos and the one red.

## Type

Typography revision approved by James on 2 January 2027: Source Serif 4 on `title`, `name`, `section`, `reading`, `dropCap`, and `cardTitle` (editorial headings and long reading); Hanken Grotesk on every other existing role, including body, labels, numbers, buttons, search and controls. Use the existing font sizes, line heights and tracking. Regular for reading and titles, medium for buttons, never bold. The system tab bar keeps Apple's font. This is a typography-only revision; no new components, layouts, colours, or variants.

| Use | Size / line |
|---|---|
| Number | 44 / 50, or 56 / 64 on a church page |
| Title | 34 / 44 |
| Name | 28 / 36 |
| Section | 22 / 30 |
| Reading | 21 / 35 |
| Body, button | 17 / 24 |
| Label | 15 / 21 |

Letter spacing on titles is about -2%. Do not go tighter: Vietnamese marks collide. All text follows the phone's text size setting.

### Small text beside big text

Locked by James on 31 December 2026, so people skim faster.

- Raised, for a count or a verse number: Tân Ước with a small 27, a small 16 before the verse.
- Same line, for a unit after a number: chương, MB, km, phút.
- About half the big size, never under 13: 15 beside a section title, 17 beside a page title. Quiet grey `#68686D`, 4.5:1 or more.
- Never lower than the line. It would hit Vietnamese marks such as ạ, ợ and ự.
- One per line, and only for extra facts. Never for times, dates, warnings or anything people must not miss.
- Skip a count people can already see: three rows on screen do not need a small 3.
- Not on buttons or list rows. A choice chip may carry a count, in `#55555A` so it reads on the pressed grey.
- VoiceOver says it in full: "Tân Ước, 27 sách", "câu 16".

## Hierarchy

1. Size first, then colour, never weight.
2. One big thing per view. Its label is about three times smaller.
3. Pairs share a size: black for the answer, grey for the context.
4. A number sits directly on its label, in the same card.
5. Three gaps: 2 to 6 inside a pair, 10 to 20 inside a group, 32 between groups.

## Buttons

- Switches, checkboxes and radio marks: main red when on, grey when off.
- Raised means press. Cards and photos stay flat.
- Main: red pill, 50 high, one per screen. Second: white pill, 50 high.
- Choices: white pills, 44 high. The chosen one is grey and pressed in.
- Round tools: white, 44. Search: floating white pill, 54 high.
- Corners: 20 on inset photos, cards and groups. Buttons are full pills.

### Icons on buttons

Approved by James on 31 December 2026. One question decides it: does the tap hand you to something outside the app?

- Yes: icon and word. Gọi (`phone`), Chỉ đường (`directions`), Mở trang nguồn (`open-link`).
- No: word only. Gửi, Xong, Tiếp tục, Đọc bài, Đọc tiếp, Xem danh sách, Nhắc tôi.
- Side by side: both have an icon, or neither does.
- Left of the word, 20, gap 8, centred together. Outline, same colour as the word. Never solid, never emoji.
- One icon, one meaning, everywhere. No arrows or chevrons on buttons.
- 44 high pills: words only. Icon alone: only the round buttons.
- Busy: the spinner takes the place of the icon, and the button keeps its width.
- VoiceOver reads the word, never the icon.

## Icons: outline or solid

Solid means "on now". Nothing else is solid.

| Icon | Outline | Solid |
|---|---|---|
| Tab bar | Tabs you are not on | The chosen tab |
| Bookmark | Not saved | Saved |
| Prayer circle | Not finished | Finished, with a check |
| Menu rows, map, clock, settings, sliders | Always | Never |
| Back, close, arrows, search | Always | Never |

- One solid icon per group of choices, such as the tab bar. Saved and finished marks can repeat down a list.
- Outline and solid share one shape and size.
- Every icon is soft, small ones too: round line ends, rounded corners, no sharp points. The tip of a chevron is a curve (radius 3.4 on a 24 grid), not a corner.
- Line weight is set by what shows on screen, not by the grid: 2 pt at any size, 2.5 pt for chevron, close and check, which look lighter.
- Do not use the stock SF Symbols chevron. The app draws its own set, including the back button.
- Never rely on the fill alone: the tab also gets its grey pill, and VoiceOver reads "đã chọn" or "đã lưu".
- The calendar icon shows today's date. Tab names stay visible.

## Emoji: filter chips and languages only

- Use one in a chip that filters a list, such as Gần bạn or Lễ chiều nay. Size 21, left of the word, never alone.
- Languages: a flag goes before the language name wherever a language is chosen or shown, so people skim faster (James, 31 December 2026). Tiếng Việt 🇻🇳, English 🇬🇧. Size 24 to 28 in a list, 20 beside a value. Always with the name, never the flag alone, and VoiceOver reads only the name.
- In a row of chips, all have one or none do. Three emoji chips at most.
- Things only: places, times of day, weather. No faces, hands, hearts, saints or sacraments.
- Apart from a language, never on cards, tiles, list rows, buttons, titles or empty screens, and never as decoration. Use an outline icon or a photo there.
- Never on a screen showing Scripture, prayers or feast names.
- Android draws its own set, so check each one there.

## Chips, icons and avatars

Locked by James on 31 December 2026. Each part answers one question, so a page can be skimmed.

| Part | Question | Look |
|---|---|---|
| Fact chip on a photo | Which one? | Dark, flat, 32 tall, bottom right, icon and value |
| Line icon before a fact | What kind of fact? | Outline, 22, quiet grey |
| Avatar beside a name | Who? | Circle, 48 in a list, 60 on the page |

- Fact chip: one per photo, the fact people compare by. The same fact all down a list. It is not a button, so it is not raised. Do not repeat it in the text below.
- Line icon: only when the lines hold different kinds of facts. One icon keeps one meaning everywhere. One clock covers all Mass times.
- Avatar: circle for who, square for a place or scene. Never a copy of the photo above it: show the patron saint. No picture: the outline church icon in a grey circle, never letters.
- The date a church was checked sits on its page, not in the list.

## Edge to edge

1. The photo or colour touches both sides and runs under the status bar. No margin, no corners.
2. A white sheet slides over it: overlap 28 or more, top corners 28.
3. Use it when the page is about one thing: today, one church, your place in the Bible, one prayer.
4. Lists of photos stay inset at 16.
5. Below it, use the full width: numbers in two columns, buttons side by side.

## Soft edges: progressive blur and fade

Locked by James on 31 December 2026, from Apple's progressive blur and fade edges.

| Where | What | Values |
|---|---|---|
| Under the tab bar | Light fade, so the glass bar shows what is under it | 114 tall, blur 0 to 3, fade to 40% |
| Under the status bar and small title, once scrolled | Blur and fade | 132 tall, blur 0 to 16 |
| Words on a photo | Blur under the words, then a dark fade | Blur 0 to 14, starts just above the words |
| A row that slides sideways | Fade only, on the side with more | Last 56 |
| Scripture and prayers that scroll | Fade only, no blur | Last 150 |

- Blur grows step by step toward the edge. Never one flat blurred strip, never a line.
- The fade is the colour of the page: white on white, black on black.
- Use it only where content continues. Not on cards, buttons or pages that do not scroll.
- A button never sits under the blur.
- Text over blur still needs 4.5:1, measured on the brightest and darkest photo.
- With Reduce Transparency on, use the plain page colour instead.
- Use the system scroll edge effect where iOS has it. Where blur is slow or missing, such as older Android phones, keep the fade and drop the blur.

## Liquid Glass

Asked for by James on 31 December 2026, details approved the same day: parts that float use Apple's Liquid Glass, so people can see what is under them.

- Glass: the tab bar, the card on the map, the reader panel, the verse panel, and short sheets.
- Solid: tall sheets, forms, lists, the date picker, Scripture and prayers. Reading, typing and small numbers need a calm page.
- Dark glass where the page behind is black: the tab bar on Lịch and the panel on a dark reading page.
- Never glass on glass. Buttons and groups on glass are solid or a light white tint.
- The main button stays solid red. Red never tints the glass.
- Words on glass are black or `#454549` on light, white or `#D6D6DB` on dark. 4.5:1 or more on the busiest thing under them.
- Content runs under the glass, and the last row can still scroll clear of it.
- iOS 26: the real system glass. Older iPhones: blur 9 with white at 72% (46% on the map). Android and Reduce Transparency: solid.

## Timeline

Asked for and approved by James on 31 December 2026. On the line, today is a calendar shape, not a circle.

- Where: Lịch, Tìm ngày lễ, Giờ Kinh. Only things that happen in time order. Not readings, prayers, search results, saved things or settings. The rosary beads and night prayer steps keep their own form.
- Keep it slim. It only guides the eye, so the space goes to the pictures and words.
- The line: 1.5 wide, `#48484A` on black, `#D1D1D6` on white. Marks sit in a column 30 wide, content starts 10 after it.
- Today: a calendar shape, 30 × 30, one solid main red. Body corners 8, two small tabs on top, number 16 in white. Never two colours.
- The weekday, 13, sits above the mark on every day, never inside the shape.
- Other days: the number at 16, no shape.
- The month grid keeps circles, never the calendar shape. Today is a red circle. When another day is picked, that day is a black circle and today is a plain red number.
- Hours in Giờ Kinh: grey dots of 10. The hour for now is 14 and red.
- One red mark per list: now.
- A new month stops the line, names the month, and starts a new line.
- Never ticks, a filled line or counts. It shows time, not a score.
- Marks keep their size with large text. Words wrap and the line grows with the row.
- VoiceOver reads the full date: "Thứ Tư, 30 tháng 12, hôm nay".
- No motion of its own. It scrolls with the list.

## Native parts

Use Apple's tab bar, swipe back, sheets, grouped lists, date pickers, share sheet and Maps. Buttons and search are the only custom-styled controls.

## Pictures

Real photos in neutral daylight, one large per screen. Text on a photo needs a dark fade and 4.5:1 contrast. Church lists get one each. Readings have none. No AI-made images at release.

### Preview pictures

Locked by James on 31 December 2026.

In Lịch:

- Great feasts (lễ trọng): a card beside the line, 310 × 150, corners 20, words at the bottom over blur.
- Today: a small picture, 64 square, corners 14, right after the date, 12 before the name. The whole row opens the reading, with a soft chevron at the right, 16, `#AEAEB2`. No button in the row.
- Nearby days: the same small picture, only when the day has its own, such as a saint. Ordinary weekdays are words only.
- Pulling the handle up folds the month to one week, so more days show. Pulling down opens it again.
- Every day keeps its date, as the mark on the timeline.

Everywhere, use a preview picture only if all three are true:

1. It is quicker to recognise than the words.
2. It belongs to this row only.
3. It is still clear at 64: one face or one scene, cropped close.

- Yes: feast days, churches, saints, news. No: ordinary weekdays, Bible books, prayers, Mass times, settings.
- Picture missing in a row: leave it out. On a church card: the outline church icon.
- Feast art is classical painting marked public domain. Record artist, title and source, and check rights before release.

## Layout

Side margin 16 for text and cards. Touch size 44 or more. Light and dark from the first build.

### Actions on the right

James's rule, 31 December 2026: people reach for actions near their right thumb.

- An action in a row sits at the right. Its picture goes at the left.
- A main button on its own line runs full width.
- Two buttons side by side: the main one is on the right.
- Never a lone button on the left.

## When something is missing

Locked by James on 31 December 2026.

- Say what still works first: "Không có mạng, vẫn đọc được".
- Always one way forward: a list, another place, the nearest church. Never a dead end.
- Keep the page and change only the missing part. No internet does not hide the readings.
- Saved content shows its date.
- Outline icon and plain words. No sad faces, emoji or blame.
- Never guess. No Mass time on record means we say so.
- Ask for location only when someone taps Gần bạn, and for reminders only when someone sets one.
- First open is one page with Bỏ qua. No account, tour or permissions.

## Decided on 31 December 2026

1. Main button on black: white while praying (night prayer, rosary), red elsewhere.
2. Rosary beads: white when done, a ring around the current one, grey for the rest.
3. Phone in dark mode: every screen follows it with the Dark colours. Night prayer, the rosary and the agenda are always dark.
4. Motion: reuse the Essentials from https://transitions.dev/. See `design/MOTION.md`.
5. Reading path: screens S7 to S10 on the canvas and the reader in dark mode. A marked verse on black is `#5C4B10` behind white words.
6. Church path: screens S11 to S14. Map pins show the next Mass time, and the chosen pin is black. The dot for where you are keeps the phone's own blue, the only blue in the app.
7. "Của bạn": screens S15 to S20. Reminders are off until someone turns one on, and the phone asks for permission then. The lock screen shows only "Đến giờ cầu nguyện" unless someone changes it.
8. Prayer path: screens S21 to S25. In a prayer said together, small grey words mark who speaks: Xướng, Đáp, Chung.
9. The last five first-release screens: S26 to S30.
10. "Small text beside big text", with its details.
11. Names: "Kinh Sáng" and "Kinh Tối" belong to Giờ Kinh only. The everyday prayers are "Kinh dâng ngày" and "Kinh ban tối". Still to be confirmed by someone who knows the prayers well.
12. Switches, checkboxes and radio marks use the main red when on: `#D42F17`, dark `#FF6A4D`. Off stays grey. This replaced black.
13. A first small working version: Hôm nay, Lịch and the reader, on iPhone, with placeholder text.
14. Timeline in Lịch, Tìm ngày lễ and Giờ Kinh, with today as a solid red calendar shape on the line.
15. Icons on buttons: only when the tap leaves the app.
16. Dark mode keeps the light red `#FF6A4D` everywhere: buttons, switches and red words.
17. Liquid Glass details, with a solid red button on glass.
18. Logo: D1, a stained glass window with a slanted morning sunbeam that colours the dark wall. The approved picture is `design/assets/app-icon/D1-approved-draft.png`. It still needs a clean redraw, small sizes, dark and one-colour versions, and a check against other apps' icons.
19. Words on the light red are near-black `#1D1D1F`: filled red parts in dark mode only. In light mode words on red stay white.
20. Lịch: tapping the month title, with a small chevron, opens Chọn ngày: the phone's own date wheel, a Hôm nay button, and a row to Tìm ngày lễ.
21. "Nguồn bản văn" is a row at the end of every reading, chapter and prayer. Nothing is added at the top.
22. Dark versions and small states (sending, field to fix, undo, calendar days, loading, pressed row): canvas board "3 Last gaps before building".
23. Daytime Giờ Kinh uses the Kinh Tối layout in light colours.
24. Choosing a province or ward opens from the church search page.
25. The first release hides rows for later work: Mân Côi, Hàng ngày, Các Thánh, Giáo lý, Tin tức.
26. Packages: `design/PACKAGES.md` is the full allowed list. Anything else needs James.


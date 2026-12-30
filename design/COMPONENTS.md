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

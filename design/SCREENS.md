# Screens

Status: locked by James on 31 December 2026. `../DESIGN.md` wins over this file.

41 screens: 35 drawn, 6 not drawn. 0 of the missing ones are needed for the first release.
Canvas: https://claude.ai/artifact/AWZ4WKGzB1QupFrqJ1faFT

Route names are suggestions. "Drawn" gives the board name on the canvas.

| Screen | Route | Opens as | Drawn | Phase |
|---|---|---|---|---|
| Mở lần đầu | /welcome | full screen, once | E1 | P0 |
| Hôm nay | `/(today)` | tab | T1 | P0 |
| — Đọc bài | `/readings/[date]` | push | S1 | P0 |
| — — Chữ và màu trang | `/text-settings` | sheet | S2 | P0 |
| — — Nguồn bản văn | `/source/[id]` | sheet | S23 | P0 |
| Lịch | `/(calendar)` | tab | T2 | P0 |
| — Một ngày | `/day/[date]` | push | S7 | P0 |
| — Chọn ngày | `system date picker` | sheet | S27 | P0 |
| — Tìm ngày lễ | `/feasts` | push | S26 | P0 |
| Kinh Thánh | `/(bible)` | tab | T3 | P0 |
| — Chọn chương | `/bible/[book]` | push | S8 | P0 |
| — — Đọc Kinh Thánh | `/bible/[book]/[chapter]` | push | S9 | P0 |
| — — — Câu đã chọn | `/verse-actions` | sheet | S10 | P0 |
| — — — Ghi chú | `/note/[id]` | sheet | S28 | P0 |
| — Kết quả tìm | `/bible/search` | in place | S29 | P0 |
| Nhà thờ | `/(churches)` | tab | T4 | P0 |
| — Một nhà thờ | `/church/[id]` | push | S5 | P0 |
| — — Báo giờ sai | `/church/[id]/report` | sheet | S13 | P0 |
| — Bản đồ | `/churches/map` | push | S11 | P0 |
| — Chọn tỉnh, phường | `/churches/place` | sheet | S12 | P0 |
| — Kết quả tìm | `/churches/search` | in place | S14 | P0 |
| Thêm | `/(more)` | tab | T5 | P0 |
| — Kinh nguyện | `/prayers` | push | S3 | P0 |
| — — Đọc kinh | `/prayers/[id]` | push | S21 | P0 |
| — Giờ Kinh | `/hours` | push | S22 | P0 |
| — — Kinh Tối | `/hours/[date]/[office]` | full screen | S4 | P0 |
| — Mân Côi | `/rosary` | full screen | S6 | P1 |
| — Hàng ngày | `/daily` | push | **no** | P1 |
| — Các Thánh | `/saints` | push | **no** | P1 |
| — — Một vị thánh | `/saints/[id]` | push | **no** | P1 |
| — Giáo lý | `/catechism` | push | **no** | P1 |
| — — Một bài | `/catechism/[id]` | push | **no** | P1 |
| — Tin tức | `/news` | push | **no** | P1 |
| — Đã lưu | `/saved` | push | S15 | P0 |
| — Cài đặt | `/settings` | push | S16 | P0 |
| — — Ngôn ngữ, giáo phận, bản dịch | `/settings/[choice]` | push | S17, S25 | P0 |
| — — Lời nhắc | `/settings/reminders` | push | S18 | P0 |
| — — Nội dung đã tải | `/settings/downloads` | push | S19 | P0 |
| — — Dữ liệu của bạn | `/settings/data` | push | S20 | P0 |
| — Nguồn và bản quyền | `/sources` | push | S24 | P0 |
| — Góp ý | `/feedback` | push | S30 | P0 |

## How screens open and close

| Opens as | Back | Tab bar |
|---|---|---|
| tab | Tapping the tab again goes to its first page, then to the top | shown |
| push | Swipe from the left edge, the back button, Android back | shown on lists, hidden while reading, on a church page and on the map |
| sheet | Swipe down, the close button, tap outside | covered |
| full screen | The close button, Android back. The place is kept | hidden |
| in place | Clear the search | shown |

- Each tab remembers its own pages and scroll position.
- Coming back returns to the same date, scroll position and search words.
- A sheet never opens another sheet. Close the first, or go to a page.
- Closing Báo giờ sai or Góp ý with unsent text asks first. Nothing else asks. Ghi chú saves by itself.
- A broken link opens the parent page and says so. It never shows other content instead.

## Links between tabs

- Hôm nay, Thánh lễ gần nhất → Một nhà thờ. Opens Nhà thờ instead when no church is saved.
- Hôm nay, ngày lễ sắp tới → Một ngày. Same page the calendar uses.
- Lịch, a day row → Đọc bài. For the day of that row.
- Đã lưu → Any saved verse, prayer or church. Back returns to Đã lưu.
- Lời nhắc trên màn hình khoá → The exact page. Back goes to its tab, never out of the app.

## States every screen needs

| Screen | First use or empty | No internet | Data missing | Long text |
|---|---|---|---|---|
| Hôm nay | No saved church: the tile says "Tìm giờ lễ" | E2 | "Chưa có dữ liệu cho ngày này", with a source link | Feast name wraps to 3 lines and the photo grows |
| Lịch | none | works from the saved pack | Same line, in that day's row | Names wrap, never cut |
| Đọc bài | none | works | Reference and a link to the source | Follows the text size, to 200% |
| Kinh Thánh | "Đọc tiếp" hidden until something is read | works | A book not downloaded: size and "Tải về" | Book names wrap |
| Nhà thờ | Search and chips, no location asked | saved list with its date | E4, E5, "Chưa có giờ lễ" | Parish name wraps to 2 lines |
| Bản đồ | none | E3 | List button stays | none |
| Một nhà thờ | none | works, with its date | A missing line is left out; a missing Mass time says so | Times wrap under each other |
| Đã lưu | "Chưa lưu gì" and one line on how to save | works | A removed item says so and can be deleted | wraps |
| Search | Recent searches | works on saved data | "Không tìm thấy", with close matches | none |

## Left to draw

Every first-release screen is drawn. What is left is for later (P1): Hàng ngày, Các Thánh, Giáo lý, Tin tức and their pages.

## Every first-release screen in detail

Scope: the 34 P0 screens in the table above. S6 (Mân Côi) and the 6 P1 screens are excluded. Every state cites a reference picture from `design/ref/` or states `no picture`. Any user-facing wording not drawn on a board or already listed above is shown in Vietnamese and English and marked `(new words)`. Rules from `../DESIGN.md`, `COMPONENTS.md`, `MOTION.md` and `Catholic_App_Vietnam_Handoff_v2/01_PRODUCT_REQUIREMENTS.md` apply across all screens.

### 1. Mở lần đầu (E1)
- Route: `/welcome` (full screen, once).
- Board / picture: `design/source/E1.html`, `design/ref/E1.png`.
- Shared components: `PhotoHeader`, `WhiteSheet`, `Button` (main red `Tiếp tục`; top-right white 44 pill `Bỏ qua`), `Row` (language choice with flag and red radio), `Slider` (text size preview).
- Data needed: Default `preferences` (Vietnamese, medium text size, Vietnam general calendar), season hero photo, UI strings (`vi`, `en`).
- Links out and back: `Bỏ qua` opens `/(today)` with defaults; `Tiếp tục` saves chosen language and text size and opens `/(today)`. Back: Android back skips to `/(today)` like `Bỏ qua`. Never shown again once dismissed.
- States:
  - First use or empty: default screen (`design/ref/E1.png`).
  - Loading: bundled defaults render at once, no spinner (`no picture`).
  - No internet: works offline with bundled defaults (`no picture`).
  - Data missing: hero photo missing uses black `#1B2430`/`#000000` header fallback (`no picture`).
  - Error: if saving preference fails, show inline plain text `Không lưu được cài đặt, thử lại` / `Could not save settings, try again` `(new words)` and still allow `Bỏ qua` (`no picture`).
  - Long text: heading `Chọn rồi đọc ngay` and preview text wrap; sheet scrolls above fixed bottom button (`no picture`).
  - Dark: page and sheet follow dark tokens (`#000000` page, `#1C1C1E` groups, `#FFFFFF` text, `#FF6A4D` radio and button; button text contrast in Needs James) (`no picture`).
  - 200% text: sheet scrolls vertically; `Bỏ qua` wraps or grows vertically; `Slider` stays 44 touch height (`no picture`).
  - Android: uses system flag glyphs (check rendering), system status bar, hardware/gesture back skips to `/(today)` (`no picture`).

### 2. Hôm nay (T1)
- Route: `/(today)` (tab).
- Board / picture: `design/ref/T1-hom-nay.png` (no `design/source/T1.html` in repo; offline layout in `design/source/E2.html`, `design/ref/E2.png`).
- Shared components: `PhotoHeader` (with progressive blur and dark fade), `WhiteSheet`, `Button` (main red `Đọc bài`), `StatTile` (2 tiles), `SavedNotice`, native tab bar (`GlassSurface`).
- Data needed: Today's liturgical day (`days`), next upcoming major feast (`feasts`), saved church next Mass time (`saved`, `churches`), pack saved date (`downloads`), season photo.
- Links out and back: `Đọc bài` -> `/readings/[date]` (today); left `StatTile` -> `/church/[id]` if a church is saved, else `/(churches)`; right `StatTile` -> `/day/[date]` (next major feast); missing-data source link -> `/source/[id]` or `/sources`; tab bar -> other 4 tabs. Back: tab root; re-tapping tab scrolls to top.
- States:
  - First use or empty: no saved church so left `StatTile` says `Tìm giờ lễ` (`no picture`).
  - Loading: bundled pack renders immediately; pull-to-refresh only (`Skeleton` not used on cold start) (`no picture`).
  - No internet: shows `SavedNotice` below tiles: `Không có mạng, vẫn đọc được` / `Đang dùng bản lưu ngày ...` (`design/ref/E2.png`).
  - Data missing: shows `Chưa có dữ liệu cho ngày này` with a source link (`no picture`).
  - Error: refresh failure keeps previous valid content and shows `SavedNotice` `Không cập nhật được, đang dùng bản lưu` / `Could not update, showing saved data` `(new words)` (`no picture`).
  - Long text: feast title wraps up to 3 lines and `PhotoHeader` grows; `StatTile` labels wrap (`no picture`).
  - Dark: `WhiteSheet` becomes `#000000`, tiles `#1C1C1E`, next Mass `#FF6A4D`, dark `GlassSurface` tab bar (`no picture`).
  - 200% text: the two `StatTile`s stack vertically into 1 column; `PhotoHeader` grows; page scrolls cleanly (`no picture`).
  - Android: solid tab bar (no Liquid Glass), fade without progressive blur on older phones, edge-to-edge under status bar (`no picture`).

### 3. Đọc bài (S1)
- Route: `/readings/[date]` (push).
- Board / picture: `design/source/S1.html`, `design/ref/S1.png`.
- Shared components: `RoundButton` (back, `Aa`, bookmark), `ChoiceChip` (reading parts), `ReadingText` (`SmallText` raised verse numbers, highlight, bottom fade 150).
- Data needed: Day's reading set (`readings`), saved bookmarks/highlights (`saved`), reader `preferences`, source record (`sources`).
- Links out and back: `Aa` -> `/text-settings` (S2 sheet); `Lưu` -> toggles bookmark (`Icon` outline/solid); tap/hold verse -> `/verse-actions` (S10 sheet); source trigger (placement in Needs James) -> `/source/[id]` (S23 sheet); `ChoiceChip` -> switches reading part. Tab bar hidden. Back: edge swipe, back `RoundButton`, Android back -> returns to caller (`Hôm nay`, `Lịch`, `Một ngày`, `Đã lưu`) at preserved position; from lock-screen reminder -> `/(today)`.
- States:
  - First use or empty: none (opens on `Bài đọc I`) (`design/ref/S1.png`).
  - Loading: reads from local pack immediately (`no picture`).
  - No internet: works fully from saved pack (`no picture`).
  - Data missing: shows reference (e.g., `1 Ga 2,12-17`) and `Chưa có bản văn được cấp phép` / `Licensed text not available yet` `(new words)` with `Mở trang nguồn` (`no picture`).
  - Error: broken deep link opens parent (`/(today)` or `/(calendar)`) and shows `Không tìm thấy bài đọc cho ngày này` / `Readings for this date were not found` `(new words)` (`no picture`).
  - Long text: `ChoiceChip` row scrolls horizontally with 56 `rowFade`; reading follows text size up to 200% (`no picture`).
  - Dark: `#000000` page, `#FFFFFF` text, `#2C2C2E` round buttons, `#5C4B10` highlight (follows `design/ref/S9d.png` style; S1 itself has `no picture`).
  - 200% text: `ChoiceChip` row scrolls horizontally; headings and paragraphs reflow with no clipping (`no picture`).
  - Android: hardware/gesture back pops screen; fade only at bottom (`no picture`).

### 4. Chữ và màu trang (S2)
- Route: `/text-settings` (sheet).
- Board / picture: `design/source/S2.html`, `design/ref/S2.png`.
- Shared components: `GlassSurface` (short sheet), `RoundButton` (`Đóng`), A-/A+ size control (see report on `Slider` conflict), `Slider` (brightness), theme choice buttons (`Sáng`, `Tối`).
- Data needed: Reader `preferences` (text size step, theme), current brightness.
- Links out and back: None (live preview updates underlying reader; a sheet never opens another sheet). Back: swipe down, close `RoundButton`, tap outside, Android back -> closes sheet and keeps scroll position.
- States:
  - First use or empty: opens with current default size, brightness, and theme (`design/ref/S2.png`).
  - Loading: instant local state (`no picture`).
  - No internet: works offline (`no picture`).
  - Data missing: not applicable (defaults to medium size, system brightness, light/system theme) (`no picture`).
  - Error: if OS blocks brightness write, keep text size and theme working and show `Không đổi được độ sáng trên máy này` / `Cannot change brightness on this device` `(new words)` (`no picture`).
  - Long text: sheet grows vertically to fit wrapped labels without clipping (`no picture`).
  - Dark: dark `GlassSurface` (`#1C1C1E` fallback), `#FFFFFF` text, `#2C2C2E` close button (`no picture`).
  - 200% text: `Sáng` and `Tối` cards stack or grow vertically; labels never truncate (`no picture`).
  - Android: solid sheet surface (no Liquid Glass); brightness slider uses Android window brightness (`no picture`).

### 5. Nguồn bản văn (S23)
- Route: `/source/[id]` (sheet).
- Board / picture: `design/source/S23.html`, `design/ref/S23.png`.
- Shared components: `GlassSurface` (short sheet), `RoundButton` (`Đóng`), `Row` (value rows), `Button` (second white pill with `open-link` icon `Mở trang nguồn`).
- Data needed: Source metadata (`sources`: reference, edition, rightsholder, rights status, last checked date, source URL).
- Links out and back: `Mở trang nguồn` -> opens external canonical URL in system browser. Back: swipe down, close `RoundButton`, tap outside, Android back -> closes sheet.
- States:
  - First use or empty: shows source fields for the open text (`design/ref/S23.png`).
  - Loading: instant from local pack (`no picture`).
  - No internet: source facts still show; tapping `Mở trang nguồn` shows `Cần có mạng để mở trang nguồn` / `Internet needed to open the source page` `(new words)` (`no picture`).
  - Data missing: missing optional fields are omitted; if no URL, `Mở trang nguồn` is unavailable with `Chưa có trang nguồn` / `No source link available` `(new words)` (`no picture`).
  - Error: invalid source ID closes sheet or shows `Không tìm thấy thông tin nguồn` / `Source details not found` `(new words)` (`no picture`).
  - Long text: rightsholder and edition names wrap to multiple lines inside each `Row` (`no picture`).
  - Dark: dark `GlassSurface`, `#FFFFFF` text, `#D6D6DB` quiet text (`no picture`).
  - 200% text: label and value stack vertically inside each `Row`; sheet scrolls if taller than screen (`no picture`).
  - Android: solid sheet surface; `Mở trang nguồn` opens Chrome Custom Tab (`no picture`).

### 6. Lịch (T2)
- Route: `/(calendar)` (tab).
- Board / picture: `design/source/T2.html`, `design/ref/T2.png`, `design/ref/T2-lich.png`.
- Shared components: `RoundButton` (`Tháng trước`, `Tháng sau`), `MonthGrid` (fold handle), `DayCell`, `TimelineRow` (today red calendar shape, `Thumb` 64, great feast card 310x150, month break), native tab bar (dark `GlassSurface`).
- Data needed: Month days and agenda (`days`), great feast paintings (`feasts`), selected diocese (`preferences`).
- Links out and back: `Tháng trước`/`Tháng sau` -> changes month; tap `DayCell` -> selects day and scrolls agenda; tap today row -> `/readings/[date]` (S1); tap other day row or great feast card -> `/day/[date]` (S7); date jump trigger (Needs James) -> `Chọn ngày` (S27); feasts trigger (Needs James) -> `/feasts` (S26); handle drag/tap -> folds `MonthGrid` to 1 week. Back: tab root; re-tapping tab returns to today.
- States:
  - First use or empty: opens on current month with today selected (`design/ref/T2.png`).
  - Loading: instant from local calendar pack (`no picture`).
  - No internet: works fully from saved pack (`no picture`).
  - Data missing: outside pack range shows one plain line in that day's row: `Chưa có dữ liệu cho ngày này` with source link (`no picture`).
  - Error: corrupted/unreadable date row falls back to missing-data line and offers `Nguồn và bản quyền` (`no picture`).
  - Long text: feast and saint names wrap in `TimelineRow`, never cut; timeline line grows with row height (`no picture`).
  - Dark: agenda is always `#000000` (`design/ref/T2.png`); in dark mode the top `MonthGrid` switches to `#000000` with `#FFFFFF` numbers and `#2C2C2E` arrows (`no picture`).
  - 200% text: `MonthGrid` folds easily to week view; `TimelineRow` keeps 30x30 date mark size while text wraps (`no picture`).
  - Android: solid dark tab bar; great feast card drops blur and keeps dark fade on older phones (`no picture`).

### 7. Một ngày (S7)
- Route: `/day/[date]` (push).
- Board / picture: `design/source/S7.html`, `design/ref/S7.png`.
- Shared components: `PhotoHeader`, `RoundButton` (back, bookmark), `WhiteSheet`, `Row` (reading links), `FactLine` (`Nguồn lịch mẫu`), `Button` (second white `Nhắc tôi` left, main red `Đọc bài` right).
- Data needed: Day details (`days`), reading references (`readings`), feast painting (`feasts`), saved state (`saved`), reminder state.
- Links out and back: Any reading `Row` -> `/readings/[date]` (S1 at that reading); `Nguồn lịch mẫu` -> `/source/[id]` (S23 sheet); `Nhắc tôi` -> schedules reminder for this feast (prompts notification permission if needed); `Đọc bài` -> `/readings/[date]` (S1); bookmark -> toggles saved day. Tab bar shown or hidden: hidden while viewing detail/reading? (Check `SCREENS.md`: `S7` has fixed bottom action buttons and no tab bar on `design/ref/S7.png`). Back: edge swipe, back `RoundButton`, Android back -> returns to caller (`Lịch`, `Hôm nay`, `Tìm ngày lễ`).
- States:
  - First use or empty: default feast day view (`design/ref/S7.png`).
  - Loading: instant from local pack (`no picture`).
  - No internet: works fully offline (`no picture`).
  - Data missing: omits photo (black `PhotoHeader` fallback), hides missing reading rows, shows `Chưa có dữ liệu cho ngày này` with source link (`no picture`).
  - Error: invalid date in deep link opens `/(calendar)` with `Không tìm thấy ngày này` / `This date was not found` `(new words)` (`no picture`).
  - Long text: feast title and rank/colour/lunar subtitle wrap cleanly inside `WhiteSheet`; content scrolls above buttons (`no picture`).
  - Dark: `#000000` sheet, `#1C1C1E` group, `#FFFFFF` text, `#2C2C2E` round buttons, `#FF6A4D` main button (`no picture`).
  - 200% text: `Nhắc tôi` and `Đọc bài` stack vertically with `Đọc bài` on top (`COMPONENTS.md` rule); rows wrap (`no picture`).
  - Android: hardware/gesture back pops screen; ripple/press feedback per `MOTION.md` (`no picture`).

### 8. Chọn ngày (S27)
- Route: `system date picker` (sheet).
- Board / picture: `design/source/S27.html`, `design/ref/S27.png`.
- Shared components: Solid sheet (never glass), native date picker (per `SCREENS.md` and `DESIGN.md`) or custom `RoundButton` + `MonthGrid` + `DayCell` + `Button` (`Hôm nay`, `Xem [d.m]`) per `S27.html` (see report Needs James).
- Data needed: Current selected date, today's date, covered calendar date range (`days`).
- Links out and back: `Hôm nay` -> jumps to today and closes; `Xem [d.m]` -> selects date and closes, updating `Lịch` or `Giờ Kinh`. Back: swipe down, close `RoundButton`, tap outside, Android back -> dismisses without change.
- States:
  - First use or empty: opens on current selected month/date (`design/ref/S27.png`).
  - Loading: instant (`no picture`).
  - No internet: works offline (`no picture`).
  - Data missing: dates outside covered calendar pack can still be picked, then `Lịch`/`Một ngày` shows `Chưa có dữ liệu cho ngày này` (`no picture`).
  - Error: invalid date input prevented by picker bounds (`no picture`).
  - Long text: header month/year wraps; buttons stack at 200% (`no picture`).
  - Dark: `#1C1C1E` solid sheet, `#FFFFFF` text, `#FF6A4D` confirm button (`no picture`).
  - 200% text: `Hôm nay` and `Xem [d.m]` stack with `Xem [d.m]` on top (`no picture`).
  - Android: native Android Material date picker dialog if system picker is used (`no picture`).

### 9. Tìm ngày lễ (S26)
- Route: `/feasts` (push).
- Board / picture: `design/source/S26.html`, `design/ref/S26.png`.
- Shared components: `RoundButton` (back), `SearchField` (`Tên lễ, tên thánh`), `ChoiceChip` (`Lễ trọng`, `Tất cả`), `TimelineRow` (`Thumb` 64, chevron), `Empty`.
- Data needed: Year's feasts and saints (`feasts`), selected diocese (`preferences`).
- Links out and back: Any `TimelineRow` -> `/day/[date]` (S7); `ChoiceChip` -> switches between `Lễ trọng` and `Tất cả`; `SearchField` -> filters list in place (accents optional). Tab bar shown on lists per `SCREENS.md` (note: `S26.html` omits tab bar; see report). Back: edge swipe, back `RoundButton`, Android back -> returns to `/(calendar)` at preserved state.
- States:
  - First use or empty: opens on `Lễ trọng` for current liturgical year (`design/ref/S26.png`).
  - Loading: instant local query (`no picture`).
  - No internet: works offline from saved calendar pack (`no picture`).
  - Data missing: feast without painting leaves `Thumb` out (`DESIGN.md` rule); year outside pack shows `Empty` `Chưa có dữ liệu năm này` / `No data for this year yet` `(new words)` (`no picture`).
  - Error: query error falls back to unfiltered list (`no picture`).
  - Long text: feast names wrap; timeline line stretches with row (`no picture`).
  - Dark: `#000000` page, `#FFFFFF` text, `#48484A` timeline line, `#2C2C2E` back button (`no picture`).
  - 200% text: `ChoiceChip`s wrap or scroll; date rail stays 30 wide while text wraps (`no picture`).
  - Android: hardware/gesture back pops to `/(calendar)` (`no picture`).

### 10. Kinh Thánh (T3)
- Route: `/(bible)` (tab).
- Board / picture: `design/source/T3.html`, `design/ref/T3.png`.
- Shared components: `PhotoHeader` (dark window photo), `SearchField` (`Tìm sách, câu, từ`), `RoundButton` (white chevron on `Đọc tiếp`), `WhiteSheet`, `ChoiceChip` (`Tân Ước` + `SmallText` 27, `Cựu Ước` + `SmallText` 46), `Row`, native tab bar (`GlassSurface`).
- Data needed: 73 books (`bible-books`), last reading position (`saved`), download status (`downloads`).
- Links out and back: Focus/type in `SearchField` -> `/bible/search` (S29 in place); `Đọc tiếp` -> `/bible/[book]/[chapter]` (S9); book `Row` -> `/bible/[book]` (S8) if downloaded, else shows size + `Tải về` to start download; `ChoiceChip` -> switches `Tân Ước` / `Cựu Ước`; tab bar -> other 4 tabs. Back: tab root; re-tapping tab scrolls to top.
- States:
  - First use or empty: `Đọc tiếp` block hidden until something is read (`SCREENS.md`) (`no picture`).
  - Loading: local list renders immediately (`no picture`).
  - No internet: works on downloaded books; undownloaded book shows `Cần có mạng để tải` / `Internet needed to download` `(new words)` (`no picture`).
  - Data missing: book not downloaded shows its size in MB and `Tải về` (`SCREENS.md`) (`no picture`).
  - Error: broken deep link opens `/(bible)` and shows `Không tìm thấy sách hoặc chương này` / `Book or chapter not found` `(new words)` (`no picture`).
  - Long text: book names wrap inside `Row`; `SmallText` counts stay 13+ (`no picture`).
  - Dark: `#000000` sheet, `#1C1C1E` book group, `#FFFFFF` text, dark `GlassSurface` tab bar (`no picture`).
  - 200% text: `Đọc tiếp` text wraps above/beside round button; book rows grow cleanly (`no picture`).
  - Android: solid tab bar; SearchField shadow uses elevation (`no picture`).

### 11. Chọn chương (S8)
- Route: `/bible/[book]` (push).
- Board / picture: `design/source/S8.html`, `design/ref/S8.png`.
- Shared components: `RoundButton` (back), `SmallText` (`chương` unit on same line), `ChapterGrid` (5 columns, 48 circles, last-read `#E5E5EA`), `Button` (main red `Đọc tiếp chương N`).
- Data needed: Selected book metadata and chapter count (`bible-books`), last-read chapter in this book (`saved`).
- Links out and back: Tap any chapter number -> `/bible/[book]/[chapter]` (S9); tap `Đọc tiếp chương N` -> `/bible/[book]/[chapter]` (S9). Tab bar hidden (matches `design/ref/S8.png` with fixed bottom CTA). Back: edge swipe, back `RoundButton`, Android back -> returns to `/(bible)` at same scroll/testament.
- States:
  - First use or empty: no last-read chapter yet (no grey circle; bottom button behavior in Needs James: hide or show `Đọc chương 1` / `Read chapter 1` `(new words)`) (`no picture`).
  - Loading: instant local lookup (`no picture`).
  - No internet: works offline for downloaded books (`no picture`).
  - Data missing: if book pack not downloaded, shows pack size and main `Button` `Tải về` (`no picture`).
  - Error: invalid book ID opens `/(bible)` with `Không tìm thấy sách này` / `Book not found` `(new words)` (`no picture`).
  - Long text: long book titles (e.g., `Công vụ Tông Đồ`) wrap before `N chương`; virtualized grid for 150 Psalms (`no picture`).
  - Dark: `#000000` page, `#FFFFFF` numbers, `#2C2C2E` last-read circle and back button, `#FF6A4D` main button (`no picture`).
  - 200% text: `ChapterGrid` drops from 5 columns to 4 or 3 columns so 48pt+ circles never overlap (`no picture`).
  - Android: hardware/gesture back pops to `/(bible)` (`no picture`).

### 12. Đọc Kinh Thánh (S9)
- Route: `/bible/[book]/[chapter]` (push).
- Board / picture: `design/source/S9.html`, `design/ref/S9.png`; dark `design/source/S9d.html`, `design/ref/S9d.png`.
- Shared components: `RoundButton` (back, `Aa`, bookmark), `ReadingText` (`SmallText` raised verse numbers, highlight, bottom fade 190), `ChapterNav` (prev/next `RoundButton` + `Chương N`).
- Data needed: Book/chapter verses (`bible-chapters`), highlights/bookmarks (`saved`), notes (`notes`), reader `preferences`, source/rights metadata (`sources`).
- Links out and back: `Aa` -> `/text-settings` (S2 sheet); `Lưu` -> toggles bookmark; tap/hold verse -> `/verse-actions` (S10 sheet); `ChapterNav` prev/next -> adjacent chapter; `Chương N` -> `/bible/[book]` (S8); source trigger (Needs James) -> `/source/[id]` (S23 sheet). Tab bar hidden. Back: edge swipe, back `RoundButton`, Android back -> returns to caller (`S8`, `T3`, `S29`, `S15`) and saves reading offset.
- States:
  - First use or empty: opens at chapter 1 verse 1 or deep-linked verse (`design/ref/S9.png`).
  - Loading: instant local SQLite read (`no picture`).
  - No internet: works fully offline (`no picture`).
  - Data missing: shows reference and `Chưa có bản văn được cấp phép` / `Licensed text not available yet` `(new words)` with `Mở trang nguồn` (`no picture`).
  - Error: invalid chapter opens `/bible/[book]` with `Chương này không có trong bản dịch` / `This chapter is not in this edition` `(new words)` (`no picture`).
  - Long text: follows text size to 200%, preserves scroll on resize/rotation (`no picture`).
  - Dark: `#000000` page, `#FFFFFF` text, `#5C4B10` highlight, `#2C2C2E` round buttons (`design/ref/S9d.png`).
  - 200% text: title and verses reflow cleanly; `ChapterNav` hides prev on ch 1 and next on last chapter (`no picture`).
  - Android: hardware/gesture back pops screen; fade only at bottom (`no picture`).

### 13. Câu đã chọn (S10)
- Route: `/verse-actions` (sheet).
- Board / picture: `design/source/S10.html`, `design/ref/S10.png`.
- Shared components: `GlassSurface` (short sheet), `VerseActions` (close `RoundButton` `Bỏ chọn`, 5 round buttons 52px: `Sao chép`, `Chia sẻ`, `Lưu`, `Ghi chú`, `Tô sáng`).
- Data needed: Selected verse ID(s) and text, edition copy/share rights, current bookmark/highlight/note state.
- Links out and back: `Sao chép` -> copies text with attribution (`Copy to clipboard` check); `Chia sẻ` -> native share sheet with attribution; `Lưu` -> toggles bookmark; `Ghi chú` -> closes S10 first, then opens `/note/[id]` (S28 sheet); `Tô sáng` -> toggles highlight; tapping more verses on underlying text extends selection. Back: swipe down, `Bỏ chọn`, tap outside, Android back -> clears dotted selection underline and closes sheet.
- States:
  - First use or empty: one verse selected (`design/ref/S10.png`).
  - Loading: instant local actions (`no picture`).
  - No internet: all 5 actions work offline (share passes text to OS share sheet) (`no picture`).
  - Data missing: if edition forbids copying/sharing, `Sao chép` and `Chia sẻ` are unavailable with `Bản dịch này không cho sao chép` / `This edition does not allow copying` `(new words)` (`no picture`).
  - Error: clipboard/save failure shows `Message` `Không thực hiện được, thử lại` / `Action failed, try again` `(new words)` (`no picture`).
  - Long text: multi-verse reference (e.g., `1 Cô-rin-tô 13,4-13`) wraps inside header (`no picture`).
  - Dark: dark `GlassSurface`, `#FFFFFF` text, `#2C2C2E` action buttons (`no picture`).
  - 200% text: 5 action buttons wrap into 2 rows so labels never clip (`no picture`).
  - Android: solid sheet surface; uses Android share sheet (`no picture`).

### 14. Ghi chú (S28)
- Route: `/note/[id]` (sheet).
- Board / picture: `design/source/S28.html`, `design/ref/S28.png`.
- Shared components: Solid tall sheet, `RoundButton` (`Đóng`), `Button` (top-right red pill `Xong`), multiline text input, native keyboard.
- Data needed: Existing note by ID or new note for verse reference (`notes`).
- Links out and back: `Xong` -> saves locally to `user.db` and closes sheet. Back: swipe down, close `RoundButton`, tap outside, Android back -> closes sheet (see report contradiction: `SCREENS.md` asks if unsent text; `S28.html` says `Tự lưu, chỉ nằm trên máy này`).
- States:
  - First use or empty: empty textbox with placeholder `Viết ghi chú của bạn` / `Write your note` `(new words)` (`no picture`; filled state is `design/ref/S28.png`).
  - Loading: instant local read/write (`no picture`).
  - No internet: works fully offline (`no picture`).
  - Data missing: if linked verse was removed by pack update, still shows saved reference and user note text (`no picture`).
  - Error: local write error shows inline plain text `Không lưu được ghi chú, thử lại` / `Could not save note, try again` `(new words)` (`no picture`).
  - Long text: textbox scrolls freely above keyboard with no character cutoff (`no picture`).
  - Dark: `#1C1C1E` solid sheet, `#FFFFFF` text, `#FF6A4D` `Xong` button (`no picture`).
  - 200% text: header and `Xong` stay 44pt+ touch targets; textbox scrolls above keyboard (`no picture`).
  - Android: `adjustResize` keeps `Tự lưu, chỉ nằm trên máy này.` visible above keyboard; hardware back triggers close behavior (`no picture`).

### 15. Kết quả tìm - Kinh Thánh (S29)
- Route: `/bible/search` (in place).
- Board / picture: `design/source/S29.html`, `design/ref/S29.png`.
- Shared components: `SearchField` (with clear X), `SmallText` (raised hit count beside `Câu`), result rows (with `#FFF1A3` match highlight), `Empty`, native tab bar (`GlassSurface`).
- Data needed: Offline FTS5 index of `bible-chapters`, `bible-books` aliases/reference parser, `notes`, local recent searches.
- Links out and back: Tap verse result -> `/bible/[book]/[chapter]` (S9 at matched verse); tap note result -> `/bible/[book]/[chapter]` (S9) or `/note/[id]` (S28); tap clear X -> clears query and returns in place to `/(bible)` (T3); tab bar -> other 4 tabs. Back: clear search or Android back -> returns to `T3`.
- States:
  - First use or empty: blank query shows local recent searches (`Tìm gần đây` / `Recent searches` `(new words)`) (`no picture`).
  - Loading: bounded offline FTS5 query (target <= 300 ms); no blocking spinner (`no picture`).
  - No internet: works fully offline on downloaded Bible and notes (`no picture`).
  - Data missing: no matches shows `Empty` `Không tìm thấy` with close suggestions or reference hint (e.g., `Thử tìm “Ga 3,16” hoặc bỏ dấu` / `Try “Ga 3,16” or search without accents` `(new words)`) (`no picture`).
  - Error: invalid reference (e.g., `Gio-an 99,1`) shows explicit correction `Sách Gio-an có 21 chương` / `John has 21 chapters` `(new words)` (`no picture`).
  - Long text: matched verse snippets wrap cleanly across multiple lines (`no picture`).
  - Dark: `#000000` page, `#FFFFFF` text, `#5C4B10` match highlight, dark `GlassSurface` tab bar (`no picture`).
  - 200% text: search input and result rows expand vertically; hit count `SmallText` stays readable (`no picture`).
  - Android: solid tab bar; keyboard search action triggers query (`no picture`).

### 16. Nhà thờ (T4)
- Route: `/(churches)` (tab).
- Board / picture: `design/source/T4.html`, `design/ref/T4.png`; no-nearby `design/source/E4.html`, `design/ref/E4.png`; location-off `design/source/E5.html`, `design/ref/E5.png`.
- Shared components: `SearchField` (`Tên nhà thờ, phường, tỉnh`), `ChoiceChip` (emoji filters: `⛪ Gần bạn`, `🌙 Lễ chiều nay`, `☀️ Chúa Nhật` with 56 `rowFade`), `ChurchCard` (photo, `FactChip`, `Avatar` 48, name, address, next Mass time), floating `Bản đồ` pill, `SavedNotice`, `Empty`, `Skeleton`, native tab bar (`GlassSurface`).
- Data needed: Verified parish directory (`churches`), saved pack date (`downloads`), optional foreground GPS (only when user taps `Gần bạn`), `Asia/Ho_Chi_Minh` clock.
- Links out and back: Focus/type `SearchField` -> `/churches/search` (S14 in place); tap `ChurchCard` -> `/church/[id]` (S5); tap `Bản đồ` -> `/churches/map` (S11); tap `Gần bạn` -> asks foreground location once (denied -> E5); E4 `Chọn nơi khác` / E5 `Chọn tỉnh, thành` -> `/churches/place` (S12 sheet); E5 `Mở Cài đặt` -> OS App Settings; tab bar -> other 4 tabs. Back: tab root; re-tapping tab scrolls to top.
- States:
  - First use or empty: shows search, filter chips (none requiring GPS active), and covered area list without asking for location (`no picture`; active-nearby list is `design/ref/T4.png`).
  - Loading: `Skeleton` pulse while church photos load or list refreshes (`no picture`).
  - No internet: shows saved church list with `SavedNotice` showing saved date (`no picture`).
  - Data missing: no nearby church shows `E4` (`Chưa có nhà thờ gần bạn / Đây là nơi gần nhất`, `design/ref/E4.png`); location off shows `E5` (`Chưa bật vị trí / Bạn vẫn tìm được theo nơi`, `design/ref/E5.png`); church without verified schedule shows `Chưa có giờ lễ` (`design/ref/S14.png` shows this row label; `ChurchCard` variant `no picture`); missing avatar shows outline church icon (`design/ref/T4.png` `Giáo xứ Mẫu B`).
  - Error: GPS timeout shows `E5` fallback so user can pick province/ward (`no picture`).
  - Long text: parish name wraps up to 2 lines; address and next Mass time align cleanly (`no picture`).
  - Dark: `#000000` page, `#1C1C1E` fallback/groups, `#FFFFFF` text, `#FF6A4D` next Mass time, dark `GlassSurface` tab bar (`no picture`).
  - 200% text: `ChurchCard` metadata stacks next Mass time below parish name; emoji chips scroll horizontally (`no picture`).
  - Android: verify Android emoji glyphs on the 3 chips; solid tab bar (`no picture`).

### 17. Một nhà thờ (S5)
- Route: `/church/[id]` (push).
- Board / picture: `design/source/S5.html`, `design/ref/S5.png`.
- Shared components: `PhotoHeader` (with `FactChip` distance), `RoundButton` (back, bookmark `Lưu nhà thờ`), `WhiteSheet`, `Avatar` (60), `FactLine` (address, Mass times, phone, verified date + `Báo giờ sai`), `SavedNotice`, `Button` (`Gọi` second white with `phone` icon left, `Chỉ đường` main red with `directions` icon right).
- Data needed: Parish record and verified schedule/exceptions (`churches`), saved state (`saved`), offline pack date (`downloads`), optional distance.
- Links out and back: `Lưu nhà thờ` -> toggles saved church; `Báo giờ sai` -> `/church/[id]/report` (S13 sheet); `Gọi` -> OS phone dialer; `Chỉ đường` -> native Maps directions. Tab bar hidden. Back: edge swipe, back `RoundButton`, Android back -> returns to caller (`T4`, `S11`, `S14`, `T1`, `S15`) at preserved state.
- States:
  - First use or empty: default verified parish page (`design/ref/S5.png`).
  - Loading: `Skeleton` only for remote photo fetch (`no picture`).
  - No internet: works from saved pack, shows `SavedNotice` with saved date; `Gọi` still works, `Chỉ đường` hands off to Maps (`no picture`).
  - Data missing: missing phone/address/photo lines are left out (missing photo uses black `PhotoHeader`, missing patron uses outline church `Avatar`); missing/unverified Mass time shows `Chưa xác minh giờ lễ` / `Mass times not verified` (PRD S06) and hides red next-Mass badge (`no picture`).
  - Error: invalid church ID opens `/(churches)` with `Không tìm thấy nhà thờ này` / `Church not found` `(new words)` (`no picture`).
  - Long text: Mass times wrap under each other; parish name and address wrap cleanly (`no picture`).
  - Dark: `#000000` sheet, `#FFFFFF` text, `#FF6A4D` next Mass time and `Chỉ đường` button, `#2C2C2E` round buttons (`no picture`).
  - 200% text: header stacks next Mass time under name; `Gọi` and `Chỉ đường` stack with `Chỉ đường` on top (`no picture`).
  - Android: `Chỉ đường` opens geo intent / Google Maps; hardware back pops screen (`no picture`).

### 18. Báo giờ sai (S13)
- Route: `/church/[id]/report` (sheet).
- Board / picture: `design/source/S13.html`, `design/ref/S13.png`.
- Shared components: Solid tall sheet (never glass), `RoundButton` (`Đóng`), `Row` (mass selector, corrected time, native switch `Không còn lễ này`, optional `Đường dẫn`, optional `Cách liên hệ bạn`), `Button` (main red `Gửi` with `Button loading` and `Success check`).
- Data needed: Parish ID, name, current Mass schedule list (`churches`), user correction input.
- Links out and back: `Gửi` -> submits correction to rate-limited endpoint (never auto-publishes), shows `Success check`, closes sheet. Sheet never opens another sheet. Back: swipe down, close `RoundButton`, tap outside, Android back -> asks confirmation via native alert if unsent text/changes exist (`SCREENS.md`).
- States:
  - First use or empty: prefilled with church name and first/selected Mass row (`design/ref/S13.png`).
  - Loading: `Gửi` shows spinner after 300 ms while keeping button width, VoiceOver says `Đang gửi` (`no picture`).
  - No internet: shows inline notice `Không có mạng. Lưu tạm để gửi sau khi có mạng?` / `No internet. Save to send when back online?` `(new words)` with explicit opt-in queue (`no picture`).
  - Data missing: if church has no listed Mass times yet, switches `Thánh lễ` row to `Thêm giờ lễ mới` / `Add a new Mass time` `(new words)` (`no picture`).
  - Error: missing required time or invalid URL shakes field (`Error state shake`, 280 ms) with plain non-red words and outline icon below field; server error shows `Chưa gửi được, thử lại` / `Could not send, try again` `(new words)` (`no picture`).
  - Long text: parish name, URL, and disclaimer wrap; form scrolls cleanly above fixed `Gửi` button (`no picture`).
  - Dark: `#1C1C1E` solid sheet, `#2C2C2E` groups, `#FF6A4D` switch on and `Gửi` button (`no picture`).
  - 200% text: `Row` labels and values stack vertically; `Gửi` stays full width (`no picture`).
  - Android: `adjustResize` keeps fields visible above keyboard; hardware back triggers unsent-text check (`no picture`).

### 19. Bản đồ (S11)
- Route: `/churches/map` (push).
- Board / picture: `design/source/S11.html`, `design/ref/S11.png`; offline `design/source/E3.html`, `design/ref/E3.png`.
- Shared components: Native map (`expo-maps`), `RoundButton` (back, `Về chỗ bạn`), `SearchField` (`Tên nhà thờ, phường`), `MapPin`, `MapCard` (`GlassSurface` + 64px photo `Thumb`), `Empty` (`E3`).
- Data needed: Parish coordinates and verified next Mass times (`churches`), optional foreground GPS, network map tiles.
- Links out and back: Tap `MapPin` -> selects pin (black) and shows `MapCard`; tap `MapCard` -> `/church/[id]` (S5); tap `Về chỗ bạn` -> centers on user (asks foreground permission if needed); `E3` `Xem danh sách` -> returns to `/(churches)`; `E3` `Thử lại` -> retries map load. Tab bar hidden. Back: edge swipe, back `RoundButton`, Android back -> returns to `/(churches)`.
- States:
  - First use or empty: map opens on covered area or chosen place with `MapCard` hidden until a pin is tapped (`no picture`; chosen pin is `design/ref/S11.png`).
  - Loading: map tiles load progressively; pins render immediately from local DB (`no picture`).
  - No internet: shows `E3` (`Bản đồ cần có mạng / Danh sách vẫn xem được` with `Thử lại` and `Xem danh sách`, `design/ref/E3.png`).
  - Data missing: church with no verified Mass time renders `Chưa có giờ` pill (`design/ref/S11.png`); map provider outage keeps `Xem danh sách` button (`E3`).
  - Error: tile/provider error falls back to `E3` view (`no picture`).
  - Long text: `MapCard` parish name and address wrap cleanly up to 2 lines (`no picture`).
  - Dark: dark map style, dark `GlassSurface` `MapCard`, `#2C2C2E` round buttons, `#FF6A4D` next Mass time (`no picture`).
  - 200% text: `MapCard` stacks next Mass time under parish name; `MapPin` pills grow horizontally to fit time (`no picture`).
  - Android: uses Google Maps via `expo-maps` (or chosen provider), solid `MapCard` (no Liquid Glass), hardware back returns to list (`no picture`).

### 20. Chọn tỉnh, phường (S12)
- Route: `/churches/place` (sheet).
- Board / picture: `design/source/S12.html`, `design/ref/S12.png`.
- Shared components: Solid tall sheet (never glass), `RoundButton` (`Đóng`), `SearchField` (`Phường, xã, tỉnh, thành`), `Row` (`Gần bạn`, `Gần đây`, `Tỉnh, thành`), `Empty`.
- Data needed: Covered provinces/wards with current and legacy aliases (`churches`), local recent places.
- Links out and back: `Gần bạn` -> asks foreground location once and closes sheet (or shows E5 if denied); any place `Row` -> sets area filter on `/(churches)` and closes sheet. Back: swipe down, close `RoundButton`, tap outside, Android back -> closes sheet without changing place.
- States:
  - First use or empty: `Gần đây` section hidden until user has picked a place before (`no picture`; with recent place is `design/ref/S12.png`).
  - Loading: instant local search (`no picture`).
  - No internet: works fully offline on bundled/saved place index (`no picture`).
  - Data missing: search matching uncovered province shows `Empty` `Chưa có dữ liệu cho nơi này. Hiện mới có Hà Nội và Thành phố Hồ Chí Minh` / `No data for this area yet. Currently covering Hanoi and Ho Chi Minh City` `(new words)` (`no picture`).
  - Error: none expected (local data) (`no picture`).
  - Long text: province/ward names and coverage note wrap inside `Row` (`no picture`).
  - Dark: `#1C1C1E` solid sheet, `#2C2C2E` groups, `#FFFFFF` text (`no picture`).
  - 200% text: rows grow vertically; province subtitle stacks under ward name (`no picture`).
  - Android: hardware back closes sheet (`no picture`).

### 21. Kết quả tìm - Nhà thờ (S14)
- Route: `/churches/search` (in place).
- Board / picture: `design/source/S14.html`, `design/ref/S14.png`.
- Shared components: `SearchField` (filled + clear X), `Row` (`Nơi`), `ResultRow` (`Avatar` 48 or church fallback icon, name, address + distance, next Mass time or `Chưa có giờ lễ`), `Empty`, native tab bar (`GlassSurface`).
- Data needed: Local SQLite index of `churches` (parish names, aliases, wards, provinces, schedules), local recent searches.
- Links out and back: Tap place `Row` -> filters `/(churches)` to that place; tap `ResultRow` -> `/church/[id]` (S5); clear X -> returns in place to `/(churches)` (T4); tab bar -> other 4 tabs. Back: clear search or Android back -> returns to `T4`.
- States:
  - First use or empty: blank query shows local recent searches (`Tìm gần đây` / `Recent searches` `(new words)`) (`no picture`).
  - Loading: instant local query (`no picture`).
  - No internet: works fully offline on saved parish directory (`no picture`).
  - Data missing: parish without schedule shows `Chưa có giờ lễ` (`design/ref/S14.png`, `Giáo xứ Mẫu C`); no matches shows `Empty` `Không tìm thấy` with close matches (`no picture`).
  - Error: query error falls back to empty state with retry (`no picture`).
  - Long text: parish names and addresses wrap cleanly (`no picture`).
  - Dark: `#000000` page, `#1C1C1E` place group, `#FFFFFF` text, `#FF6A4D` next Mass time, dark `GlassSurface` tab bar (`no picture`).
  - 200% text: `ResultRow` stacks next Mass time under address; `Avatar` stays 48 (`no picture`).
  - Android: solid tab bar; keyboard search action filters list (`no picture`).

### 22. Thêm (T5)
- Route: `/(more)` (tab).
- Board / picture: `design/source/T5.html`, `design/ref/T5.png`.
- Shared components: `Row` (grouped cards with outline `Icon` 24, optional value, chevron), native tab bar (`GlassSurface`).
- Data needed: Current recommended Hour label (`hours`), P0 visible menu items (P1 items `Mân Côi`, `Hàng ngày`, `Các Thánh`, `Giáo lý`, `Tin tức` deferred; see report Needs James).
- Links out and back: `Kinh nguyện` -> `/prayers` (S3); `Giờ Kinh` -> `/hours` (S22); `Đã lưu` -> `/saved` (S15); `Cài đặt` -> `/settings` (S16); `Nguồn và bản quyền` -> `/sources` (S24); `Góp ý` -> `/feedback` (S30); tab bar -> other 4 tabs. Back: tab root; re-tapping tab scrolls to top.
- States:
  - First use or empty: default menu (`design/ref/T5.png`, minus P1 items if hidden for P0).
  - Loading: instant (`no picture`).
  - No internet: works fully offline (`no picture`).
  - Data missing: if Hours pack not licensed/available, `Giờ Kinh` value is omitted (`no picture`).
  - Error: broken deep link opens `/(more)` and shows `Không mở được mục này` / `Could not open this section` `(new words)` (`no picture`).
  - Long text: row titles and values wrap cleanly (`no picture`).
  - Dark: `#000000` page, `#1C1C1E` groups, `#FFFFFF` text, dark `GlassSurface` tab bar (`no picture`).
  - 200% text: row value stacks below title inside `Row` (`no picture`).
  - Android: solid tab bar (`no picture`).

### 23. Kinh nguyện (S3)
- Route: `/prayers` (push).
- Board / picture: `design/source/S3.html`, `design/ref/S3.png`.
- Shared components: `PhotoHeader` (dark window photo), `RoundButton` (back; white chevron on featured prayer), `WhiteSheet`, `Row`.
- Data needed: Prayer list and time-of-day featured prayer (`prayers`: `Kinh dâng ngày`, `Kinh ban tối`, `Kinh Đức Mẹ`, `Kinh trước bữa ăn`). (`Chuỗi Mân Côi` is P1.)
- Links out and back: Featured prayer -> `/prayers/[id]` (S21); any prayer `Row` -> `/prayers/[id]` (S21). Tab bar hidden (matches `design/ref/S3.png`). Back: edge swipe, back `RoundButton`, Android back -> returns to `/(more)` (T5).
- States:
  - First use or empty: default prayer list (`design/ref/S3.png`, minus P1 `Chuỗi Mân Côi` if hidden).
  - Loading: instant local read (`no picture`).
  - No internet: works fully offline (`no picture`).
  - Data missing: if prayer pack is missing, shows `Empty` `Chưa tải kinh nguyện` / `Prayers not downloaded` `(new words)` with link to `/settings/downloads` (`no picture`).
  - Error: invalid prayer ID returns to `/prayers` with `Không tìm thấy bài kinh này` / `Prayer not found` `(new words)` (`no picture`).
  - Long text: featured prayer title and row labels wrap cleanly (`no picture`).
  - Dark: `#000000` sheet, `#1C1C1E` group, `#FFFFFF` text, `#2C2C2E` back button (`no picture`).
  - 200% text: `PhotoHeader` grows to fit featured prayer title; rows grow vertically (`no picture`).
  - Android: hardware/gesture back pops to `/(more)` (`no picture`).

### 24. Đọc kinh (S21)
- Route: `/prayers/[id]` (push).
- Board / picture: `design/source/S21.html`, `design/ref/S21.png`.
- Shared components: `RoundButton` (back, `Aa`, bookmark), `ReadingText` (with `Xướng`, `Đáp`, `Chung` quiet grey labels and 150 bottom fade).
- Data needed: Prayer record (`prayers`), bookmark state (`saved`), reader `preferences`, source record (`sources`).
- Links out and back: `Aa` -> `/text-settings` (S2 sheet); `Lưu` -> toggles bookmark; source trigger (Needs James) -> `/source/[id]` (S23 sheet). Tab bar hidden. Back: edge swipe, back `RoundButton`, Android back -> returns to `/prayers` (S3) or `/saved` (S15).
- States:
  - First use or empty: default prayer reader (`design/ref/S21.png`).
  - Loading: instant local read (`no picture`).
  - No internet: works fully offline (`no picture`).
  - Data missing: if text not licensed, shows prayer title, `Chưa có bản kinh được cấp phép` / `Licensed prayer text not available yet` `(new words)`, and `Mở trang nguồn` (`no picture`).
  - Error: invalid prayer ID opens `/prayers` with `Không tìm thấy bài kinh này` / `Prayer not found` `(new words)` (`no picture`).
  - Long text: text reflows up to 200% with no clipping; speaker labels remain above each block (`no picture`).
  - Dark: `#000000` page, `#FFFFFF` text, `#AEAEB2` speaker labels, `#2C2C2E` round buttons (`no picture`).
  - 200% text: title and prayer lines wrap cleanly (`no picture`).
  - Android: hardware/gesture back pops screen; fade only at bottom (`no picture`).

### 25. Giờ Kinh (S22)
- Route: `/hours` (push).
- Board / picture: `design/source/S22.html`, `design/ref/S22.png`.
- Shared components: `PhotoHeader` (dark window photo), `RoundButton` (back; white chevron on featured hour), `WhiteSheet`, `Row` (`Ngày` row, `Kinh Sách` row), `HourRow` (vertical timeline rail, 14px red dot for now, 10px grey dots for others).
- Data needed: Offices for selected date (`hours`), current local time (suggests current hour, never forces), selected diocese (`preferences`).
- Links out and back: Featured hour -> `/hours/[date]/[office]` (S4); `Ngày` row -> `Chọn ngày` (S27 sheet); any `HourRow` or `Kinh Sách` -> `/hours/[date]/[office]` (S4). Tab bar hidden (`design/ref/S22.png`). Back: edge swipe, back `RoundButton`, Android back -> returns to `/(more)` (T5).
- States:
  - First use or empty: defaults to today and highlights current time-of-day hour in red (`design/ref/S22.png`).
  - Loading: instant local lookup (`no picture`).
  - No internet: works fully offline from saved pack (`no picture`).
  - Data missing: for date outside pack or unlicensed office, shows `Chưa có dữ liệu cho ngày này` with source link (`no picture`).
  - Error: invalid office deep link opens `/hours` with `Không tìm thấy giờ kinh này` / `This Hour was not found` `(new words)` (`no picture`).
  - Long text: hour names and time-of-day labels wrap; vertical timeline line grows with row (`no picture`).
  - Dark: `#000000` sheet, `#1C1C1E` groups, `#FFFFFF` text, `#FF6A4D` current dot and `Bây giờ`, `#48484A` line (`no picture`).
  - 200% text: time-of-day label stacks below hour name; dots keep 10/14 size (`no picture`).
  - Android: hardware/gesture back pops to `/(more)` (`no picture`).

### 26. Kinh Tối (S4)
- Route: `/hours/[date]/[office]` (full screen).
- Board / picture: `design/source/S4.html`, `design/ref/S4.png`.
- Shared components: `RoundButton` (on-black `#2C2C2E`: `Đóng`, `Aa`), section tabs (`Tabs sliding`), `ReadingText`, `StepBar` (4 to 6 parts), `Button` (on-black white pill `Tiếp` / final `Xong`).
- Data needed: Office parts and texts for `[date]` and `[office]` (`hours`), saved step position, reader `preferences`.
- Links out and back: `Aa` -> `/text-settings` (S2 dark glass sheet); section tabs or `Tiếp` -> moves between parts (`Page side-by-side`); final `Xong` -> marks done (`Checkbox check`) and returns to `/hours`. Tab bar hidden. Back: close `RoundButton` or Android back -> keeps current step place and returns to `/hours` (S22) or `/saved` (S15); from lock-screen reminder -> `/(more)`.
- States:
  - First use or empty: opens on part 1 (`Mở đầu`), or resumes saved step if returning (`design/ref/S4.png`).
  - Loading: instant local read (`no picture`).
  - No internet: works fully offline (`no picture`).
  - Data missing: if office text not licensed, shows office title, `Chưa có bản văn được cấp phép` / `Licensed text not available yet` `(new words)`, and `Mở trang nguồn` (`no picture`).
  - Error: invalid date/office opens `/hours` with `Không tìm thấy giờ kinh này` / `This Hour was not found` `(new words)` (`no picture`).
  - Long text: top section tabs scroll horizontally with `rowFade` 56; body text scrolls above fixed footer (`no picture`).
  - Dark: `Kinh Tối` is always `#000000` (`design/ref/S4.png`); daytime offices theme in Needs James (`no picture`).
  - 200% text: footer stacks `Tiếp` below step label if needed; section tabs scroll horizontally (`no picture`).
  - Android: hardware back saves place and closes full screen (`no picture`).

### 27. Đã lưu (S15)
- Route: `/saved` (push).
- Board / picture: `design/source/S15.html`, `design/ref/S15.png`.
- Shared components: `RoundButton` (back), `Row` (leading outline `Icon` 22 or church `Avatar` 48, trailing chevron), `Empty`, `Message` (5 s toast with `Hoàn tác`).
- Data needed: User bookmarks, highlights, notes, saved prayers/hours, saved churches (`saved`, `notes`, `churches`).
- Links out and back: Bible item -> `/bible/[book]/[chapter]` (S9 at verse); prayer/hour item -> `/prayers/[id]` (S21) or `/hours/[date]/[office]` (S4); church item -> `/church/[id]` (S5); remove action -> removes immediately and shows `Message` with `Hoàn tác`. Back: edge swipe, back `RoundButton`, Android back -> returns to `/(more)` (T5) or `/settings/data` (S20).
- States:
  - First use or empty: shows `Empty` `Chưa lưu gì` and one line on how to save: `Chạm biểu tượng lưu trên bài đọc, câu Kinh Thánh, kinh hoặc nhà thờ` / `Tap the bookmark icon on any reading, verse, prayer, or church` `(new words)` (`no picture`; populated list is `design/ref/S15.png`).
  - Loading: instant local read (`no picture`).
  - No internet: works fully offline (`no picture`).
  - Data missing: a removed item (from pack update) stays visible with `Mục này không còn trong bản dữ liệu mới` / `This item is no longer in the latest data pack` `(new words)` and a delete action (`SCREENS.md`) (`no picture`).
  - Error: delete failure keeps item and shows `Message` `Không xoá được, thử lại` / `Could not remove, try again` `(new words)` (`no picture`).
  - Long text: verse references, prayer titles, and parish names wrap cleanly (`no picture`).
  - Dark: `#000000` page, `#1C1C1E` groups, `#FFFFFF` text, `#2C2C2E` back button (`no picture`).
  - 200% text: rows grow vertically; `Message` toast wraps cleanly above bottom safe area (`no picture`).
  - Android: hardware/gesture back pops screen (`no picture`).

### 28. Cài đặt (S16)
- Route: `/settings` (push).
- Board / picture: `design/source/S16.html`, `design/ref/S16.png`.
- Shared components: `RoundButton` (back), `Row` (value and language rows with chevrons).
- Data needed: All user `preferences`, active reminder count, total downloaded MB (`downloads`), app version.
- Links out and back: `Cỡ chữ` -> `/settings/text-size` or `/text-settings` (Needs James); `Màu trang` -> `/settings/appearance` (Needs James); `Bản dịch Kinh Thánh` -> `/settings/translation`; `Ngôn ngữ` -> `/settings/language` (S25); `Giáo phận` -> `/settings/diocese` (S17); `Lời nhắc` -> `/settings/reminders` (S18); `Nội dung đã tải` -> `/settings/downloads` (S19); `Dữ liệu của bạn` -> `/settings/data` (S20). Back: edge swipe, back `RoundButton`, Android back -> returns to `/(more)` (T5).
- States:
  - First use or empty: default settings values (`design/ref/S16.png`).
  - Loading: instant local read (`no picture`).
  - No internet: works fully offline (`no picture`).
  - Data missing: if no reminders enabled shows `Tắt` / `Off` `(new words)`; if no packs downloaded shows `0 MB` (`no picture`).
  - Error: none expected (local preferences) (`no picture`).
  - Long text: row titles and values wrap cleanly; independence footer wraps (`no picture`).
  - Dark: `#000000` page, `#1C1C1E` groups, `#FFFFFF` text, `#2C2C2E` back button (`no picture`).
  - 200% text: right-side value stacks below label inside each `Row` (`no picture`).
  - Android: system flag glyph on `Ngôn ngữ` row; hardware back pops to `/(more)` (`no picture`).

### 29. Ngôn ngữ, giáo phận, bản dịch (S17, S25)
- Route: `/settings/[choice]` (push: `/settings/diocese`, `/settings/language`, `/settings/translation`, plus `text-size` / `appearance` pending Needs James).
- Board / picture: `design/source/S17.html`, `design/ref/S17.png` (Giáo phận); `design/source/S25.html`, `design/ref/S25.png` (Ngôn ngữ). No board for `Bản dịch Kinh Thánh`, `Cỡ chữ`, or `Màu trang`.
- Shared components: `RoundButton` (back), `SearchField` (on `Giáo phận` S17), `Row` (choice rows with red radio mark; language rows with flag).
- Data needed: `dioceses` list (S17), UI languages `vi`/`en` (S25), available Bible editions (translation), current `preferences`.
- Links out and back: Selecting a radio `Row` saves immediately (`Radio` motion) and preserves bookmarks, notes, and saved churches. Back: edge swipe, back `RoundButton`, Android back -> returns to `/settings` (S16).
- States:
  - First use or empty: defaults to `Tiếng Việt` (S25), `Lịch chung Việt Nam` (S17), bundled sample/licensed edition (`design/ref/S17.png`, `design/ref/S25.png`).
  - Loading: instant local read (`no picture`).
  - No internet: switching already-downloaded options works offline; picking an undownloaded Bible edition prompts download (`no picture`).
  - Data missing: searching an unlisted diocese on S17 shows `Empty` `Không tìm thấy giáo phận này` / `Diocese not found` `(new words)` with `Lịch chung Việt Nam` option; if English liturgical text is absent when choosing English, UI changes and liturgical texts stay Vietnamese with explicit note (`PRD D11`) (`no picture`).
  - Error: save failure reverts radio and shows `Message` `Không đổi được cài đặt, thử lại` / `Could not change setting, try again` `(new words)` (`no picture`).
  - Long text: diocese and edition names and subtitles wrap cleanly (`no picture`).
  - Dark: `#000000` page, `#1C1C1E` group, `#FFFFFF` text, `#FF6A4D` chosen radio (`no picture`).
  - 200% text: rows grow vertically; radio circle keeps 24 size (`no picture`).
  - Android: check flag emoji rendering on S25; hardware back pops to `/settings` (`no picture`).

### 30. Lời nhắc (S18)
- Route: `/settings/reminders` (push).
- Board / picture: `design/source/S18.html`, `design/ref/S18.png`.
- Shared components: `RoundButton` (back), `Row` (native switch rows, red when on; `Giờ yên lặng` link row), native time picker (for editing times and quiet hours; not drawn).
- Data needed: Reminder preferences, saved church name and verified schedule status (`churches`, `saved`), OS notification permission status.
- Links out and back: Turning on a reminder when permission not yet granted triggers OS notification prompt (if denied, shows inline notice with `Mở Cài đặt` / `Open Settings` `(new words)` link to OS Settings); tapping a reminder time or `Giờ yên lặng` opens native time picker. Back: edge swipe, back `RoundButton`, Android back -> returns to `/settings` (S16) and reschedules local notifications.
- States:
  - First use or empty: all reminders off by default (`DESIGN.md` Decision #7), lock-screen privacy switch (`Kín đáo trên màn hình khoá`) on by default; church Mass reminder row hidden or unavailable if no saved church (`no picture`; active example is `design/ref/S18.png`).
  - Loading: instant local toggle (`no picture`).
  - No internet: local notifications schedule and fire offline (`no picture`).
  - Data missing: if saved church schedule is unverified/stale, church Mass reminder switch is unavailable with `Chỉ nhắc Thánh lễ khi giờ lễ đã được xác minh.` (`design/ref/S18.png` caption; unavailable switch state `no picture`).
  - Error: if OS notification permission denied, switch stays off and shows plain inline words `Chưa bật thông báo cho ứng dụng` / `Notifications are turned off for this app` `(new words)` with `Mở Cài đặt` (`no picture`).
  - Long text: parish names and subtitles wrap cleanly beside the switch (`no picture`).
  - Dark: `#000000` page, `#1C1C1E` groups, `#FFFFFF` text, `#FF6A4D` switches when on (`no picture`).
  - 200% text: title and subtitle wrap cleanly beside fixed-size native switch (`no picture`).
  - Android: uses Android notification channel (`POST_NOTIFICATIONS` on Android 13+) and monochrome white reminder icon (`ASSETS.md`) (`no picture`).

### 31. Nội dung đã tải (S19)
- Route: `/settings/downloads` (push).
- Board / picture: `design/source/S19.html`, `design/ref/S19.png`.
- Shared components: `RoundButton` (back), `SmallText` (`MB` unit in title), `DownloadRow` (done black check, downloading progress bar + stop X, waiting Wi-Fi, failed `Thử lại`, out of date), `Row` (native switch `Chỉ tải bằng Wi-Fi`), `Button` (second white `Tìm bản mới`).
- Data needed: Installed and available content packs (`downloads`: name, coverage/updated date, size MB, status, progress, hash), network type (`expo-network`), free storage.
- Links out and back: Stop X -> cancels active download safely keeping previous good pack; `Thử lại` -> retries failed pack; `Chỉ tải bằng Wi-Fi` -> toggles cellular restriction; `Tìm bản mới` -> checks manifest for newer pack versions. Back: edge swipe, back `RoundButton`, Android back -> returns to `/settings` (S16) while active downloads keep running.
- States:
  - First use or empty: bundled core packs show black check; optional packs show size and `Tải về` (`no picture`; active download at 60% is `design/ref/S19.png`).
  - Loading: `Tìm bản mới` shows spinner after 300 ms keeping width; downloading pack shows live `Progress bar` (`design/ref/S19.png`).
  - No internet: shows `SavedNotice` or inline note `Không có mạng. Đang dùng các bản đã lưu` / `No internet. Using saved packs` `(new words)`; `Tìm bản mới` unavailable (`no picture`).
  - Data missing: waiting for Wi-Fi shows `Đang chờ Wi-Fi` / `Waiting for Wi-Fi` `(new words)`; out-of-date pack shows `Đã có bản mới` / `Update available` `(new words)` (`no picture`).
  - Error: failed download, bad hash, or low storage keeps previous good pack intact and shows `Tải không thành công` / `Download failed` `(new words)` or `Máy không đủ bộ nhớ` / `Not enough storage` `(new words)` with `Thử lại` (`no picture`).
  - Long text: pack titles and coverage dates wrap cleanly (`no picture`).
  - Dark: `#000000` page, `#1C1C1E` groups, `#FFFFFF` text and done check/bar, `#FF6A4D` Wi-Fi switch (`no picture`).
  - 200% text: `DownloadRow` wraps status and action cleanly; `Tìm bản mới` grows vertically (`no picture`).
  - Android: uses Android file storage and background-safe download resume (`no picture`).

### 32. Dữ liệu của bạn (S20)
- Route: `/settings/data` (push).
- Board / picture: `design/source/S20.html`, `design/ref/S20.png`.
- Shared components: `RoundButton` (back), `Row` (summary rows, export row, native switch `Gửi báo lỗi ẩn danh`, `Xoá tất cả`), native alert (destructive confirm), native share sheet.
- Data needed: Local counts from `user.db` (`saved`, `notes`, reading history), anonymous crash-report preference (off by default).
- Links out and back: `Ghi chú và câu tô sáng` / `Nhà thờ đã lưu` -> `/saved` (S15); `Đã đọc gần đây` -> recent history view/clear (Needs James); `Xuất ghi chú thành tệp` -> writes local JSON/text file of user notes and preferences (never licensed Scripture) and opens native share sheet; `Xoá tất cả` -> native alert confirmation, then wipes `user.db`. Back: edge swipe, back `RoundButton`, Android back -> returns to `/settings` (S16).
- States:
  - First use or empty: counts show `0 mục`; `Gửi báo lỗi ẩn danh` off (`no picture`; populated counts are `design/ref/S20.png`).
  - Loading: export shows brief busy state while writing file (`no picture`).
  - No internet: all viewing, export, and delete actions work offline (`no picture`).
  - Data missing: if no notes exist when tapping `Xuất ghi chú thành tệp`, shows `Chưa có ghi chú để xuất` / `No notes to export yet` `(new words)` (`no picture`).
  - Error: export or delete failure shows `Message` `Không thực hiện được, thử lại` / `Action failed, try again` `(new words)` (`no picture`).
  - Long text: `Chỉ nằm trên máy này / Không cần tài khoản` and row subtitles wrap cleanly (`no picture`).
  - Dark: `#000000` page, `#1C1C1E` groups, `#FFFFFF` text, `#FF6A4D` switch when on (`no picture`).
  - 200% text: rows grow vertically; destructive native alert scales with OS font (`no picture`).
  - Android: export uses Android share/document picker via `expo-sharing`; hardware back pops to `/settings` (`no picture`).

### 33. Nguồn và bản quyền (S24)
- Route: `/sources` (push).
- Board / picture: `design/source/S24.html`, `design/ref/S24.png`.
- Shared components: `RoundButton` (back), `Row` (source links under `Nội dung`, `Hình và chữ`, and `Báo lỗi nội dung`).
- Data needed: Source registry (`sources`), painting/photo credits (`design/assets/credits.json`), font licences (`Hanken Grotesk`, `Source Serif 4`).
- Links out and back: `Kinh Thánh`, `Bài đọc và lịch`, `Kinh nguyện, Giờ Kinh`, `Giờ lễ`, `Tranh và ảnh`, `Phông chữ` -> opens `/source/[id]` (S23 sheet) or credits detail (Needs James for multi-item lists); `Báo lỗi nội dung` -> `/feedback` (S30). Back: edge swipe, back `RoundButton`, Android back -> returns to `/(more)` (T5).
- States:
  - First use or empty: default source list (`design/ref/S24.png`).
  - Loading: instant local read (`no picture`).
  - No internet: all source names, licences, and credits read offline; external links require internet (`no picture`).
  - Data missing: pending-rights items honestly display `Đang xin phép` (per `S23.html`) (`no picture`).
  - Error: none expected (bundled registry) (`no picture`).
  - Long text: source titles, rightsholder labels, and independence notice wrap cleanly (`no picture`).
  - Dark: `#000000` page, `#1C1C1E` groups, `#FFFFFF` text, `#2C2C2E` back button (`no picture`).
  - 200% text: right-side value stacks below label inside each `Row` (`no picture`).
  - Android: hardware/gesture back pops to `/(more)` (`no picture`).

### 34. Góp ý (S30)
- Route: `/feedback` (push).
- Board / picture: `design/source/S30.html`, `design/ref/S30.png`.
- Shared components: `RoundButton` (back), `Row` (3 radio options + optional `Cách liên hệ bạn`), multiline text input (`Kể ngắn gọn điều bạn gặp`), `Button` (main red `Gửi` with `Button loading` and `Success check`).
- Data needed: Selected feedback type (`Ứng dụng gặp lỗi`, `Nội dung có chỗ sai`, `Ý tưởng mới`), message text, optional contact, non-sensitive device model and app version only.
- Links out and back: `Gửi` -> posts feedback to support endpoint, shows `Success check`, returns to caller. Back: edge swipe, back `RoundButton`, Android back -> returns to `/(more)` (T5) or `/sources` (S24) (confirming unsent text is in Needs James).
- States:
  - First use or empty: `Ứng dụng gặp lỗi` selected by default, empty textbox (`design/ref/S30.png`).
  - Loading: `Gửi` shows spinner after 300 ms keeping width, VoiceOver says `Đang gửi` (`no picture`).
  - No internet: shows plain notice `Cần có mạng để gửi góp ý` / `Internet needed to send feedback` `(new words)` and keeps typed text (`no picture`).
  - Data missing: tapping `Gửi` with empty textbox triggers `Error state shake` (280 ms) and plain non-red words `Hãy viết vài dòng trước khi gửi` / `Please write a short note before sending` `(new words)` (`no picture`).
  - Error: network/rate-limit failure keeps text and shows plain non-red words `Chưa gửi được, thử lại sau` / `Could not send, try again later` `(new words)` (`no picture`).
  - Long text: textbox expands/scrolls cleanly; privacy notice wraps (`no picture`).
  - Dark: `#000000` page, `#1C1C1E` groups/textbox, `#FFFFFF` text, `#FF6A4D` radio and `Gửi` button (`no picture`).
  - 200% text: radio rows and contact row stack vertically; form scrolls above `Gửi` (`no picture`).
  - Android: `adjustResize` keeps textbox and `Gửi` reachable above keyboard; hardware back pops screen (`no picture`).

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
- Closing Báo giờ sai or Ghi chú with unsent text asks first. Nothing else asks.
- A broken link opens the parent page and says so. It never shows other content instead.

## Links between tabs

- Hôm nay, Thánh lễ gần nhất → Một nhà thờ. Opens Nhà thờ instead when no church is saved.
- Hôm nay, ngày lễ sắp tới → Một ngày. Same page the calendar uses.
- Lịch, nút Đọc bài → Đọc bài. For the day of that row.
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

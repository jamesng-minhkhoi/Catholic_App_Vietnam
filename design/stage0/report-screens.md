# Stage 0 Report: Screens, Packages, and Sample Data

Date: 31 December 2026. Scope: 34 first-release (P0) screens. S6 (Mân Côi) and the 6 P1 screens are excluded.
Sources checked: `DESIGN.md`, `design/SCREENS.md`, `design/COMPONENTS.md`, `design/MOTION.md`, `design/ASSETS.md`, `design/tokens.json`, `design/assets/credits.json`, `app/package.json`, `app/app.json`, `Catholic_App_Vietnam_Handoff_v2/01_PRODUCT_REQUIREMENTS.md`, all HTML boards in `design/source/` (`T2`-`T5`, `S1`-`S5`, `S7`-`S30`, `S9d`, `E1`-`E5`, `F1`-`F6`), and all matching PNGs in `design/ref/` (including `T1-hom-nay.png`).

## 1. Contradictions between PRD, SCREENS.md, DESIGN.md, and boards

1. **Lịch today row button vs full-row tap (`SCREENS.md` and `S27.html` vs `T2.html` and `DESIGN.md`)**:
   - `SCREENS.md` ("Links between tabs") says: `Lịch, nút Đọc bài -> Đọc bài. For the day of that row.`
   - `S27.html` background still shows the old Lịch agenda with a red `Đọc bài` pill button and no timeline rail.
   - `DESIGN.md` ("Preview pictures", locked) and `T2.html` (`design/ref/T2.png`) say: `The whole row opens the reading, with a soft chevron at the right, 16, #AEAEB2. No button in the row.`
2. **S27 (`Chọn ngày`): native date picker vs custom sheet**:
   - `SCREENS.md` lists route `system date picker` and `DESIGN.md` ("Native parts") locks Apple's native date picker.
   - `S27.html` (`design/ref/S27.png`) draws a custom sheet with custom 44px arrows, custom 7-column month grid, and two custom buttons (`Hôm nay`, `Xem 1.1`).
3. **S28 (`Ghi chú`) unsent text confirmation vs auto-save**:
   - `SCREENS.md` says: `Closing Báo giờ sai or Ghi chú with unsent text asks first. Nothing else asks.`
   - `S28.html` says at the bottom: `Tự lưu, chỉ nằm trên máy này.` (auto-saves), while `S30.html` (`Góp ý`) has unsent text and is not covered by the confirmation rule.
4. **S2 (`Chữ và màu trang`) text size control and theme choices**:
   - `COMPONENTS.md` lists `Slider` for `text size, brightness`, and `MOTION.md` lists `Text size` as `Magnetic slider`. `E1.html` uses a `Slider` for text size.
   - `S2.html` uses a segmented `A | A` step button for text size and a `Slider` only for brightness.
   - `S2.html` only has `Sáng` and `Tối` (no `Theo máy`, no serif/sans font family, no line spacing), whereas `S16.html` (`Cài đặt`) shows `Màu trang: Theo máy` and PRD S09 asks for system default, 5 sizes, serif/sans, and line spacing.
5. **P1 features drawn on P0 boards (`T5.html`, `S3.html`)**:
   - `T5.html` shows `Mân Côi` and the full `Tìm hiểu` group (`Hàng ngày`, `Các Thánh`, `Giáo lý`, `Tin tức`), all marked P1 in `SCREENS.md`.
   - `S3.html` shows `Chuỗi Mân Côi (Mùa Mừng)`, which is P1 (`S6`).
   - PRD Sec 3 forbids shipping blank tabs or dead links.
6. **Offline downloads manager phase (`SCREENS.md` vs PRD Sec 3)**:
   - `SCREENS.md` marks `S19` (`Nội dung đã tải`) as P0; PRD Sec 3 lists "offline download manager" under P1.
7. **T1 (`Hôm nay`) scope vs PRD S02**:
   - Locked `T1-hom-nay.png` / `E2.html` intentionally omits the diocese selector, settings icon, prayer/continue-Bible shortcuts, and 7-day feast list described in PRD S02.
8. **Tab bar visibility on push lists (`SCREENS.md` vs boards)**:
   - `SCREENS.md` says push screens show the tab bar on lists and hide it while reading, on a church page, and on the map.
   - However, list push boards `S3.html` (`Kinh nguyện`), `S8.html` (`Chọn chương`), `S15.html` (`Đã lưu`), `S16.html` (`Cài đặt`), `S17.html`, `S18.html`, `S19.html`, `S20.html`, `S22.html`, `S24.html`, `S25.html`, `S26.html` (`Tìm ngày lễ`), and `S30.html` are all drawn WITHOUT the tab bar.
9. **T4 (`Nhà thờ`) default chip vs location-on-demand rule**:
   - `T4.html` draws `Gần bạn` pressed (`aria-pressed="true"`), while `DESIGN.md` and `SCREENS.md` require asking for location only after the user taps `Gần bạn` (first use must not pre-select `Gần bạn`).
10. **S5 (`Một nhà thờ`) vs PRD S06**:
    - `S5.html` omits website, share, confession/adoration, and worship language rows from PRD S06 (all optional via `FactLine` omit-when-missing rule).
11. **S1 (`Đọc bài`) vs PRD S04**:
    - `S1.html` has 3 chips (`Bài đọc I`, `Đáp ca`, `Tin Mừng`), no `Tung hô Tin Mừng` chip, no short/long/vigil toggle, no continuous-view toggle, and no visible trigger to open `S23` (`Nguồn bản văn`).

## 2. Locked lines or files that look wrong or stale (reported, not edited)

- **`design/SCREENS.md` line 77**: `Lịch, nút Đọc bài -> Đọc bài` conflicts with locked `DESIGN.md` ("Preview pictures": `No button in the row`) and `design/source/T2.html`.
- **`design/SCREENS.md` line 71**: `Closing Báo giờ sai or Ghi chú with unsent text asks first` conflicts with `S28.html` (`Tự lưu, chỉ nằm trên máy này.`).
- **`design/source/T1.html` missing**: `design/ref/T1-hom-nay.png` and `design/source/E2.html` exist, but there is no `design/source/T1.html` file in `design/source/`.
- **`DESIGN.md` Type table + `tokens.json` (`numberPage`: 56/64) vs `S5.html`**: `DESIGN.md` says `56 / 64 on a church page`, yet `S5.html` draws the next Mass time `17:30` at `28 / 36`.
- **`DESIGN.md` "Icons on buttons" vs `T4.html` floating `Bản đồ` pill**: `DESIGN.md` says button icons are only used when the tap leaves the app, yet `T4.html` puts a map icon on the in-app `Bản đồ` pill (48 tall, `#1D1D1F`).
- **`DESIGN.md` Buttons (50 high main red pill) vs `S28.html` `Xong`**: `S28.html` draws a 44-high red pill `Xong` in the top right of the sheet header.
- **`COMPONENTS.md` `Avatar` (48 in a list) vs `S15.html`**: `S15.html` draws the church avatar at `44x44` instead of `48x48`.
- **`COMPONENTS.md` `Row` (language flag 28) vs `E1.html` / `S25.html`**: Both boards draw the flag at `24px` (within `DESIGN.md`'s `24 to 28`, narrower than `COMPONENTS.md`'s `28`).
- **`tokens.json` highlight `#FFF1A3` vs `S2.html` `#FFF0A0`**: `S2.html` is slightly off the locked token `#FFF1A3`.
- **`tokens.json` dark quiet text `#AEAEB2` / large grey `#8A8A90` vs `S9d.html` `#98989F`**: `S9d.html` (and `S27.html` background) uses `#98989F`, which is not in `tokens.json`.
- **`S1.html` / `S2.html` drop cap `68 / 64`**: Drawn before verse 12 on `S1.html` and `S2.html`, absent on `S9.html`, and undocumented in `DESIGN.md` and `tokens.json`.

## 3. States with no picture

Across all 34 P0 screens, **only 5 extra state boards** exist in `design/ref/`:
- `E2.png`: Hôm nay no internet
- `E3.png`: Bản đồ no internet
- `E4.png`: Nhà thờ no nearby church
- `E5.png`: Nhà thờ location off
- `S9d.png`: Đọc Kinh Thánh dark mode
Plus 2 screens that show one secondary state inline:
- `S14.png`: missing Mass time (`Chưa có giờ lễ`) and fallback church avatar icon
- `S19.png`: active download at 60% with progress bar and stop button
And 2 screens that are always dark:
- `T2.png`: Lịch dark agenda (top month grid is still light)
- `S4.png`: Kinh Tối always dark

**Zero reference pictures exist** for any screen in these states:
- Loading / `Skeleton` state (all 34 screens; `S19` shows download progress only)
- Error state / form validation shake / broken deep link (all 34 screens)
- Long text wrapping (all 34 screens)
- 200% system text size reflow (all 34 screens)
- Android platform differences (all 34 screens)
- Dark mode on 31 of 34 screens (only `S9d`, `S4`, and `T2` bottom agenda are drawn)
- First-use / empty states on: `Hôm nay` (no saved church `Tìm giờ lễ`), `Kinh Thánh` (no `Đọc tiếp`), `Chọn chương` (unread book), `Nhà thờ` (first use before tapping `Gần bạn`), `Bản đồ` (no pin selected), `Chọn tỉnh, phường` (no recent places), `Ghi chú` (empty input), `Kết quả tìm` Bible and Churches (recent searches, `Không tìm thấy`), `Đã lưu` (`Chưa lưu gì`), `Lời nhắc` (all off by default), `Nội dung đã tải` (first run), `Dữ liệu của bạn` (0 items)
- Data-missing states on: `Hôm nay` (`Chưa có dữ liệu cho ngày này`), `Lịch` (missing day row and folded week view), `Một ngày` (missing photo/data), `Đọc bài` and `Đọc Kinh Thánh` and `Đọc kinh` and `Kinh Tối` (unlicensed text fallback), `Kinh Thánh` (undownloaded book size + `Tải về`), `Một nhà thờ` (missing photo/phone/Mass time + offline `SavedNotice`), `Đã lưu` (item removed by pack update), `Nội dung đã tải` (waiting Wi-Fi, failed `Thử lại`, out of date)
- Missing sub-screen boards under `/settings/[choice]`: `Bản dịch Kinh Thánh`, `Cỡ chữ`, `Màu trang`, and reminder/quiet-hours time picker under `S18`.

## 4. Needs James

1. **Text colour on filled `#FF6A4D` buttons in dark mode** (`DESIGN.md` "Proposed"): White on `#FF6A4D` is 2.8:1 (fails 4.5:1). Options: `#1D1D1F` text on filled red buttons in dark mode (6:1, proposed in `DESIGN.md`) vs darker red fill in dark mode.
2. **How to open `S26` (`Tìm ngày lễ`) and `S27` (`Chọn ngày`) from `T2` (`Lịch`)**: `T2.html` shows only `Tháng 12 2026` and `<` `>` buttons. Options: (a) tap `Tháng 12 2026` to open `S27` and add a round search/feasts button in the `T2` header for `S26`; (b) add a `Ngày lễ` row or chip; (c) keep `S27` trigger on the month title and place `Tìm ngày lễ` elsewhere.
3. **`S27` (`Chọn ngày`) implementation**: Options: (a) native OS date picker (`SCREENS.md`, `DESIGN.md` "Native parts", `@react-native-community/datetimepicker`); (b) custom sheet drawn in `S27.html` (`design/ref/S27.png`).
4. **Where to open `S23` (`Nguồn bản văn`) from `S1` (`Đọc bài`), `S9` (`Đọc Kinh Thánh`), and `S21` (`Đọc kinh`)**: `S1.html`/`S9.html`/`S21.html` have no source button (`S7.html` has a `Nguồn lịch mẫu` row; PRD S04 specifies a toolbar button). Options: (a) add a round info button in the reader header; (b) make the reference subtitle (`1 Ga 2,12-17`) tappable; (c) add a `Nguồn bản văn` row at the bottom of the reading.
5. **Tab bar on push list screens**: `SCREENS.md` says tab bar is shown on push lists; boards `S3`, `S8`, `S15`, `S16`, `S17`, `S18`, `S19`, `S20`, `S22`, `S24`, `S25`, `S26`, `S30` all hide it. Options: (a) hide tab bar on all push screens (matches every board); (b) keep tab bar on list push screens per `SCREENS.md`.
6. **P1 rows visible on `T5` (`Thêm`) and `S3` (`Kinh nguyện`) at P0 launch**: `T5.html` draws `Mân Côi`, `Hàng ngày`, `Các Thánh`, `Giáo lý`, `Tin tức`; `S3.html` draws `Chuỗi Mân Côi`. Options: (a) hide all P1 rows in P0 (matches PRD Sec 3); (b) show them disabled with a short note.
7. **`S2` (`Chữ và màu trang`) controls and `S16` (`Cài đặt`) appearance/size routes**:
   - Text size control: `S2.html` draws `A | A` buttons; `E1.html`, `COMPONENTS.md`, and `MOTION.md` specify `Slider`.
   - `Màu trang` (`Theo máy` on `S16.html` vs only `Sáng`/`Tối` on `S2.html`): confirm whether `Cỡ chữ` and `Màu trang` on `S16` push a `/settings/[choice]` list or open `S2`, and whether `S2` adds a third `Theo máy` option.
   - PRD S09 serif/sans and line spacing: confirm dropped for P0 (matches `DESIGN.md` single-font lock `Hanken Grotesk`).
8. **Daytime Giờ Kinh (`Kinh Sáng`, `Kinh Giữa Ngày`, `Kinh Chiều`, `Kinh Sách`) on `/hours/[date]/[office]`**: `DESIGN.md` locks dark mode for night prayer (`S4 Kinh Tối`) only. Options: (a) same stepped `S4` layout in light mode (red `Tiếp` button on light, following system dark mode); (b) continuous `S21` reading layout for daytime hours.
9. **`S28` (`Ghi chú`) save behavior and `S30` (`Góp ý`) unsent-text prompt**: `S28.html` says `Tự lưu, chỉ nằm trên máy này.` while `SCREENS.md` says closing `Ghi chú` with unsent text asks first. Options: (a) auto-save `S28` (no close prompt) and add close prompt to `S30` (`Góp ý`) alongside `S13`; (b) require `Xong` on `S28` and keep prompt on `S13` + `S28`.
10. **How to open `S12` (`Chọn tỉnh, phường`) from `T4` (`Nhà thờ`) normally**: Currently `S12` is only linked from `E4` (`Chọn nơi khác`) and `E5` (`Chọn tỉnh, thành`). Confirm whether `T4` needs a visible place trigger/chip when location is on, or if search (`S14`) covers it.
11. **`S8` (`Chọn chương`) bottom button when no chapter has been read yet**: `S8.html` shows `Đọc tiếp chương 3`. Options: (a) hide bottom button until a chapter is read (matches `T3` rule); (b) show `Đọc chương 1`.
12. **`S24` (`Nguồn và bản quyền`) and `S20` (`Dữ liệu của bạn`) child targets**:
    - On `S24`: do `Tranh và ảnh` and `Giờ lễ` open a multi-item credits list or `S23` sheet?
    - On `S20`: does `Đã đọc gần đây` open a recent-history list with clear action or prompt to clear directly?
13. **Drop-cap chapter numbers (`68 / 64`) on `S1` vs `S9`**: Drawn on `S1.html`/`S2.html`, not on `S9.html`, not in `tokens.json`. Confirm whether to keep at chapter starts only and scale/hide at 200% text.
14. **Android map provider (`S11 Bản đồ`) and native tab bar calendar date (`T1`-`T5`)**:
    - Confirm `expo-maps` (Apple Maps on iOS, Google Maps on Android with API key and billing cap) vs MapLibre/hosted tiles on Android (PRD S06 forbids public OSM tile/Nominatim endpoints).
    - Verify on iOS 26 whether `expo-router` `NativeTabs` can render dynamic day numbers in `tab-calendar` or needs 31 static icon assets / custom `expo-glass-effect` bar.
15. **Vietnamese prayer titles and Bible book names (`DESIGN.md` Decision 11, PRD S05)**: Still require review by a Vietnamese Catholic reviewer and alignment with the licensed edition manifest (all 73 books in `design/sample/bible-books.json` are marked `"check"`).
16. **Minor token vs board mismatches to confirm**: `S5` next Mass time `28` vs `tokens.json` `numberPage` `56`, `S15` avatar `44` vs `48`, `S9d` quiet text `#98989F` vs `#AEAEB2`, `S2` highlight `#FFF0A0` vs `#FFF1A3`, `S28` `Xong` pill height `44` vs `50`, `T4` floating `Bản đồ` pill icon, and `S18` time-picker layout for reminder times and `Giờ yên lặng`.

## 5. Honest gaps and lead validation steps

- Shell commands were disabled in this run, so JSON syntax, UTF-8 validity, and schema checks were verified by manual read only. The lead should run `node -e` / `jq` validation across `design/sample/*.json`.
- `design/source/T1.html` does not exist in the repository; `T1` was documented from `design/ref/T1-hom-nay.png` and `design/source/E2.html`.
- Non-Expo package versions in `design/PACKAGES.md` are marked `check` and should be resolved when installing; all licences should be re-verified in `package-lock.json` / `bun.lock` before release.
- Content permissions remain blocked for all Scripture, readings, prayers, Hours, Vietnam calendar, and parish schedules (`ASSETS.md`, PRD Sec 5). All records in `design/sample/*.json` are synthetic placeholder records with `"sample": true`.

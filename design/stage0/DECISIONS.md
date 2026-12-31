# Stage 0 decisions

Rule used: DESIGN.md wins over the other files, and the other locked files win over a drawing.

## Settled by a locked rule
- Tab bar stays visible on lists opened inside a tab. Hidden while reading, on a church page and on the map. The drawings of those lists leave it out; the rule wins.
- Chọn ngày uses the phone's own date picker, not the custom month sheet drawn in S27.
- Lịch rows have no button. The whole row opens the readings. SCREENS.md "nút Đọc bài" is out of date.
- Church page: the next Mass time is 56 / 64. S5 draws it at 28.
- Church avatars in lists are 48. S15 draws 44.
- Rows for later work are left out of the first release: Mân Côi, Hàng ngày, Các Thánh, Giáo lý, Tin tức. The PRD forbids dead links.
- Gần bạn is not chosen before the user taps it, because location is asked only then.
- Highlight is #FFF1A3. Timeline line is 1.5 in every timeline. Big grey in dark is #8A8A90, small grey #AEAEB2. Small verse numbers in light are #68686D.
- Đọc tiếp on Chọn chương is hidden until something is read, like Kinh Thánh.
- Ghi chú saves by itself, as drawn, so it never asks. Báo giờ sai and Góp ý ask before losing unsent text.

## Approved by James, 31 December 2026
- Words on the light red in dark mode: #1D1D1F.
- Board "3 Last gaps before building": month title opens the date wheel, with Tìm ngày lễ inside; Nguồn bản văn row at the end of a text; dark versions; small states.
- Text size: A | A buttons in the reader panel and a slider on first open, both as drawn.
- Daytime Giờ Kinh uses the Kinh Tối layout in light colours.
- Chọn nơi opens from the church search page.
- PACKAGES.md, tokens.json additions and the parts list.
- Screens may use the approved primitives directly, but never their helpers in `primitives/parts`, never theme values and never styles.
- Calendar numbers outside the current month use the quiet text grey (#68686D light, #AEAEB2 dark), so they meet 4.5:1.

## My review of the parts list
- Missing base primitives: AppText, Stack, Pressable, Photo, Sheet, Switch, DateWheel, TabBar. Without them shared components would need raw React Native.
- TextLinkButton becomes a Button variant.

## Measured from an approved drawing, 31 December 2026
- `heroPhotoHeight` 492 comes from E2 and T1 (Hôm nay). It was drawn but missing from tokens.json.
- `welcomeSheetTop` 290 and `photoWelcomeScrim` come from E1 (Mở lần đầu). `daySheetTop` 300 and `photoDayScrim` come from S7 (Một ngày). The photo reaches under the sheet by `sheetOverlapMin`. The photo positions of both screens are kept as the drawn rectangles.

## Owner-approved technical token, 31 December 2026
- James approved one transparent color token for native glass sheet content. It preserves the existing transparent background in both themes and changes no approved visual values or layout.

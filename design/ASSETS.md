# Assets

Status: locked by James on 31 December 2026. `../DESIGN.md` wins over this file.

## Ready

- Icons: 50 files in `icons/`, 24 grid, line 2 (chevron, close and check 2.5). Colour comes from `currentColor`. At other sizes keep the line at 2 pt on screen.
- `tab-calendar` has no number inside. The app writes today's date there.
- Solid tab icons cut their detail in white. On the black tab bar that detail must be `#2C2C2E`.
- Font: Hanken Grotesk, 400 and 500, bundled in the app. Test with "Thánh lễ kế tiếp, Phục Sinh, Đấng, ướ, ể, ỗ".

## In the folder now

| Folder | What | Can it ship? |
|---|---|---|
| `icons/` | 50 icons. None left to draw for the first release | Yes |
| `assets/feasts/` | 15 paintings, `-wide` 1600 × 900 and `-square` 512. `phuc-sinh` and `thanh-tam` are about 1000 wide | Marked public domain or CC0 on Wikimedia Commons. Source of each in `assets/credits.json`. Check once more before launch |
| `assets/seasons/` | 6 seasons and night prayer, `-standin` | No, made by AI. Replace with real photos |
| `assets/places/` | Church and night light, `-standin` | No, made by AI |
| `assets/app-icon/` | App icon, Android layers, launch mark, reminder icon | `D1-approved-draft.png` is the approved look. The other files are the old church mark, to be replaced. Do not ship them |
| `ref/` | Pictures of the designed screens, to compare the build with | For building only |

## Decorative stained-glass photographs (dark mode)

- `app/assets/photos/chartres-rose.webp` and `chartres-lancets.webp`: photographic crops of the north transept rose and five lancets, Chartres Cathedral (bay 121, c. 1230). Photo: Urban, 18 June 2006; dedicated to the public domain by its author. [Original file and licence](https://commons.wikimedia.org/wiki/File:Chartres2006_030.jpg); [historic monument record](https://pop.culture.gouv.fr/notice/palissy/IM28000460). Checked 1 January 2027. Decorative only, hidden from assistive technology. Vietnamese descriptions for reference: “Cửa sổ hoa hồng kính màu Nhà thờ Đức Bà Chartres”; “Năm ô cửa kính màu Nhà thờ Đức Bà Chartres”.
- Approval scope: dark mode only; James revised decorative opacity to 75% on 1 January 2027. Revision after the rejected 75% preview: use an absolute non-interactive backdrop rather than a footer or title decoration; keep calendar and Bible-reader headers clean, and do not add a second photo to the Prayers screen. Artwork uses 75% opacity beneath a contrast-preserving dark scrim. Verify adaptive layout and contrast on actual devices before merge. Exclude under increased contrast/transparency settings or enlarged reading text.

- Background PR proposal: use the five lancets at 75% artwork opacity, full composition (contain). The artwork is absolute and pointer-transparent and fits only the measured spare region after the short empty-state content and footer, above any reserved CTA/tab bar area. Less than 150pt spare space, populated lists, readers, light mode, large text, or reduced transparency/high contrast: no decoration. Preserve the existing original photo header; no duplicated footer image.

## Still needed

- Paintings: Chúa Ba Ngôi, Các Thánh, Các Thánh Tử Đạo Việt Nam. No AI for the martyrs.
- Real photos: 6 seasons, 1 for night prayer, one per parish.
- One square picture per patron saint. Store pictures after the build.

## Pictures

| For | How many | Master size (px) | Notes |
|---|---|---|---|
| Hôm nay | One wide photo per season, 6 to start | 1600 × 1800 | Church in Vietnam, calm sky for the words |
| Kinh Thánh, prayers | 2 dark photos | 1600 × 1400 | Light through a window |
| Great feasts | One painting per lễ trọng | 1600 × 900 and 512 × 512 | Faces clear at 64 |
| Churches | One per parish, front view | 1600 × 1200 | Taken or licensed. Missing is fine |
| Patron saints | One per saint | 512 × 512 | Face centred for the circle |
| App icon | iOS, Android, one-colour | 1024 × 1024 | To redraw from the approved D1 picture |
| Launch screen | White, small mark | vector | To redraw from the approved D1 picture |
| Reminder icon | Android, white outline | 96 × 96 | To redraw from the approved D1 picture |
| Store pictures | iPhone, iPad, Android | per store | After the build |

- Every picture on the canvas is a stand-in. AI-made ones must not ship.
- For each picture keep: title, author, source link, licence, date checked, and a Vietnamese description for VoiceOver.
- Ship as WebP or AVIF. Seasons and great feasts go inside the app; church photos download and stay saved.

## Words and data, all blocked on permission

| Content | Needs |
|---|---|
| Vietnamese Bible, 73 books | Written permission: in the app, offline, copy and share |
| Mass readings and Giờ Kinh | Written permission, separate from the Bible |
| Prayers | Source and permission for each |
| Calendar for Vietnam | An approved source for each year and diocese |
| Parishes and Mass times | Institutional source, date checked, permission |
| App text | One file each for Vietnamese and English, Vietnamese read by a Catholic reviewer |

No sound in the first release.

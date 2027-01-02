# Assets

Status: locked by James on 31 December 2026. `../DESIGN.md` wins over this file.

## Ready

- Icons: 50 files in `icons/`, 24 grid, line 2 (chevron, close and check 2.5). Colour comes from `currentColor`. At other sizes keep the line at 2 pt on screen.
- `tab-calendar` has no number inside. The app writes today's date there.
- Solid tab icons cut their detail in white. On the black tab bar that detail must be `#2C2C2E`.
- Fonts: Hanken Grotesk, 400 and 500, for UI; Source Serif 4, 400 and 500, for editorial roles approved 2 January 2027. Both bundled locally; Source Serif 4 static fonts and SIL OFL licence in `app/assets/fonts/source-serif-4/`. Test with "Thánh lễ kế tiếp, Phục Sinh, Đấng, ướ, ể, ỗ".

## In the folder now

| Folder | What | Can it ship? |
|---|---|---|
| `icons/` | 50 icons. None left to draw for the first release | Yes |
| `assets/feasts/` | 15 paintings, `-wide` 1600 × 900 and `-square` 512. `phuc-sinh` and `thanh-tam` are about 1000 wide | Marked public domain or CC0 on Wikimedia Commons. Source of each in `assets/credits.json`. Check once more before launch |
| `assets/seasons/` | 6 seasons and night prayer, `-standin` | No, made by AI. Replace with real photos |
| `assets/places/` | Church and night light, `-standin` | No, made by AI |
| `assets/app-icon/` | App icon, Android layers, launch mark, reminder icon | `D1-approved-draft.png` is the approved look. The other files are the old church mark, to be replaced. Do not ship them |
| `ref/` | Pictures of the designed screens, to compare the build with | For building only |

## Still needed

- Paintings: Chúa Ba Ngôi, Các Thánh, Các Thánh Tử Đạo Việt Nam. No AI for the martyrs.
- Real photos: 6 seasons, 1 for night prayer, one per parish.
- One square picture per patron saint. Store pictures after the build.

## Pictures

- `app/assets/photos/chartres-lancets.webp`: photographic crop of the five north transept lancets, Chartres Cathedral (bay 121, c. 1230). Photo: Urban, 18 June 2006; dedicated to the public domain by its author. [Original file and licence](https://commons.wikimedia.org/wiki/File:Chartres2006_030.jpg); [historic monument record](https://pop.culture.gouv.fr/notice/palissy/IM28000460). Checked 1 January 2027. Decorative only, hidden from assistive technology. Vietnamese description: “Năm ô cửa kính màu Nhà thờ Đức Bà Chartres”.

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

### Haven V5 onboarding photography (1 January 2027)
- `app/assets/photos/haven-v5-1.webp`: Percy Pham, Da Lat church, [Unsplash source](https://unsplash.com/photos/a-church-with-a-steeple-and-a-clock-tower-TCKqS2UqcTA); crop from verified source CDN. “Nhà thờ ở Đà Lạt trong ánh chiều.”
- `app/assets/photos/haven-v5-2.webp`: Michael Fousert, Eglise St. Martin, Yport, [Unsplash source](https://unsplash.com/photos/beige-and-brown-cathedral-interior-_adGw5v7sSo); warm crop from verified source CDN. “Bên trong nhà thờ Saint Martin.”
- `app/assets/photos/haven-v5-3.webp`: CreateTravel.tv (@greenmarketing), Notre Dame Cathedral of Saigon, [Unsplash source](https://unsplash.com/ja/%E5%86%99%E7%9C%9F/%E6%98%BC%E9%96%93%E3%81%AE%E7%99%BD%E3%81%84%E9%9B%B2%E3%81%AE%E4%B8%8B%E3%81%AE%E8%8C%B6%E8%89%B2%E3%81%A8%E7%81%B0%E8%89%B2%E3%81%AE%E3%82%B3%E3%83%B3%E3%82%AF%E3%83%AA%E3%83%BC%E3%83%88%E3%81%AE%E6%95%99%E4%BC%9A-VzDKykXWxg4); verified genuine twin-spire photo, warm edit. “Hai tháp Nhà thờ Đức Bà Sài Gòn.” Duet's provided Daniel Bernard URL did not verify; this documented candidate substitution is not a claim of exact photo identity.
- All three source pages explicitly state [Unsplash License](https://unsplash.com/license), verified 1 January 2027. Images decorative and hidden from assistive technology, no person portrayed, no app claims about real parish schedules.

### Haven V5 actual phone frame (owner correction, 1 Jan 2027)
- `app/assets/photos/haven-phone-stock.webp`: Jakub Żerdzicki, [front-facing stock photograph](https://unsplash.com/photos/a-black-and-white-photo-of-a-cell-phone-YP11byzfrYo), photographed on Sony ILCE-7RM3A; [Unsplash License](https://unsplash.com/license), free commercial use, modification and distribution. Cropped and extracted the transparent display aperture and outside background; camera, buttons and metal frame retain original photograph pixels. No brand affiliation claimed.

## 2 January 2027: approved visual source replacements

The artifact source manifest is preserved unchanged as evidence of approval. The following shippable derivatives replace the non-shippable H2 stand-in and correspond to Y1 artwork (same engravings, original 1866 public-domain scan source, not the 1974 reprint). No permission or claim about religious text follows from artwork rights.

- `app/assets/photos/hero.jpg`: real St. Nicholas Cathedral above the rose garden, Đà Lạt, Deepak-nsk, photo 28 Apr 2023, [author's CC0 dedication and source](https://commons.wikimedia.org/wiki/File:St._Nicholas_Cathedral_tower_above_rose_garden,_Da_Lat.jpg). Cropped portrait, re-encoded; description “Tháp chuông Nhà thờ Chính tòa Thánh Nicôla bên vườn hồng”. Replaces the AI hero, not the approved Church Finder header.
- `app/assets/photos/approved-c4/bible-bronze-serpent.jpg`: Gustave Doré, The Bronze Serpent, 1866, [PD-Art, original scan](https://commons.wikimedia.org/wiki/File:042.The_Bronze_Serpent.jpg), recorded source SHA1 `8e784cd5c1feef2dde54288e9b0b4dbba0cac10f`. Cropped to approved 1074×922 as a contextual image for Gio-an 3,14–15; caption names Numbers 21,4–9.
- `app/assets/photos/approved-c4/bible-creation-light.jpg`: Gustave Doré, The Creation of Light, 1866, [PD-Art, original scan](https://commons.wikimedia.org/wiki/File:001.The_Creation_of_Light.jpg), original SHA256 `e62b32789013c898b29833022546306c7ebc4d2c70110c21e27071c5d50363e9`. Cropped to approved 1170×1144, thematic reference before Gio-an 3,19; caption names Genesis 1,1–5.
- `app/assets/photos/approved-c4/reader-initial-n.jpg`: exact approved N crop (Ferrara 1497, Jennings 1908), [Project Gutenberg source no. 65847](https://www.gutenberg.org/ebooks/65847), public domain by age in the US. Decorative only, shown on matching first letter at normal size; full words remain available to accessibility.

All source pages checked 2 January 2027. No copyrighted Scripture reconstructed; sample chapter remains explicitly labelled, production text gate unchanged.

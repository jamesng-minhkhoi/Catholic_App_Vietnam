# Visual direction selection — pending owner lock
Comparative review (30 Dec 2026). All 3 directions share exactly the same functional architecture/readability and red brand accent. No visual or source affiliation is implied. The comparison PNG is original schematic UI, not a live app screenshot or copied competitor asset. Sample date/reference follows [Qui Nhon published calendar](https://gpquinhon.net/page/Lich-Cong-Giao-2024-2025.html); no licensed scripture text reproduced.
## Actual inspected visual precedents
| Reference | Observed evidence | Apply (original implementation) |
|---|---|---|
| [KTCGKPV developer reader guide](https://ktcgkpv.org/pages/help-app), [reader screenshot](https://ktcgkpv.org/img/help/app/reading_opt_scroll.png) | Warm parchment-like surface, red rubrics, large black text, distinct roles, controls for scroll | A: textual hierarchy, reader focus, Vietnamese accents and role labels |
| [Ascension publisher](https://ascensionpress.com/pages/ascension-app) | White base, dark serif titles, date strip, grouped daily readings/reflections/saint actions | A: modern editorial hierarchy and one obvious task |
| [Universalis reader instructions](https://universalis.com/n-ios-instructions.htm), [screenshot](https://universalis.com/static/bin/ios/instructions/tools.png) | Light gray reading surface, black serif content, red tools and quiet typography | A: useful reader toolbar and low decoration |
| [Thông Tin Công Giáo official promo screenshot](https://docs.i-catholic.org/img/intro-and-install/ios-app-store.jpg) | Red/green brand and white fields, multiple device captures and 3D promotional illustration | Local audience accepts recognizable red; do not copy official logo or extrapolate promotional art to all UI |
| [Sổ Tay Công Giáo](https://sotayconggiao.org/gioi-thieu) | Developer describes location/list/map and feedback; screenshot UI not independently inspected here | B: clear schedule coverage and correction, not its visual identity |
| [Catholic Mass Times guide](https://catholicmasstimes.com/catholic-mass-times-app-guide/), [Vatican News image (2024)](https://www.vaticannews.va/es/iglesia/news/2024-05/app-catholic-mass-times-10-aniversario-encontrar-iglesias-cerca.html) | Map with markers/time detail; newer guide documents nearby list, date/time filters and corrections | B: list-first with map toggle, practical route; dates vary |
| [YouVersion daily flow](https://help.youversion.com/l/en/article/a1ujtbh7lm-daily-refresh-verse-of-the-day), [publisher](https://www.life.church/billion/) | Stacked daily task, compact reading controls, dark reader with cream serif text/highlights | Single-task daily flow, clear reader dark mode |
| [Hallow official navigation](https://help.hallow.com/en/articles/9650908-overview-of-the-mobile-app), [older screen examples (2024)](https://mowmag.com/lifestyle/abbiamo-provato-hallow-l-app-di-preghiera-piu-famosa-al-mondo-ottima-se-soffri-di-insonnia-ma-sulla-fede) | Five functional tabs; earlier restrained illustration tiles and light/navy surfaces | C: focus/quiet visual cues, not copied art or current layout claim |

## A — Sách lễ hiện đại (Recommended)
Warm red/ivory editorial direction, inspired by liturgical books, with modern mobile hierarchy. Strong Vietnamese Catholic identity without imitation.
| Role | Token |
|--|--|
| canvas / surface | #F8F5EF / #FFFDF8 |
| primary / onPrimary | #7B2028 / #FFFFFF |
| text / secondary | #24201C / #6C655C |
| divider | #DAD0C4 |
| decorative accent only | #B68B4C |
| heading / reader | Noto Serif (semibold for headings; regular reader) |
| UI | Noto Sans / system; 16sp body, 20sp reader, 24–30sp anchor title |
Shape: 12px cards/8px controls, 1px lines, no shadows beyond small elevation where necessary, 8pt grid and 20pt margins. Main Today celebration uses large serif title; a red primary button; practical lists below. Calendar simple bounded grid; reader ivory with accent rubrics; map/church list B-style utility. Dark theme: #201C1B background, #2A2423 surface, #F8F3EA text, #F3B1AC accent; independently validate contrast. Advantage: calm, reverent, highly readable; risk: serif headings wrap on small/large text; use flexible layout. **Recommended because it combines source-reader precedent and modern structure, not proven retention gain.**

## B — Tiện ích Công giáo
Native clean, neutral white, strong high-contrast red and structured list headers. System typography and an information-dense but uncluttered date header. 
| Role | Token |
|--|--|
| canvas / surface | #FFFFFF / #F5F5F6 |
| primary / onPrimary | #A61C27 / #FFFFFF |
| text / secondary | #16191D / #52606D |
| divider | #DCE1E7 |
| heading, UI | Noto Sans / native system |
Reader optional Noto Serif; clear controls, selected pill and outlined utility rows. Dark theme #17191C / #25282C / #F4F5F6 / #FFB3B7 accent. Advantages: fastest practical scan hypothesis, strong Android/iOS visual familiarity and simpler build; risk: generic productivity appearance without a distinctive hierarchy.

## C — Không gian tĩnh nguyện
Soft cream, wine red and forest-ink with one editorial abstract arch/line illustration; daily prayer card foreground, gentle rhythm.
| Role | Token |
|--|--|
| canvas / surface | #FFF8E9 / #FFFFFF |
| primary / onPrimary | #762E35 / #FFFFFF |
| text / secondary | #27342B / #566156 |
| divider | #DDD2BE |
| heading/reader + UI | Noto Serif / Noto Sans |
Dark theme #23251E / #30352B / #FFF6E2 / #FFB6B6 accent. Illustrations original, subtle and never necessary for comprehension. Only decorative one hero on Today and selected seasonal screen; no AI-painted UI, stock icons/seals or heavy animation. Advantage: feeling and distinctiveness; risk: asset production and scroll density, could distract older users. Keep all utility CTAs directly visible.

## Shared specifications (all concepts)
- Five stable labels Hôm nay / Lịch / Kinh Thánh / Nhà thờ / Thêm, use native-tab semantics; selected icon + text + distinct indicator, no unlabeled key actions. No need account tab. 
- Home: civil date, verified local celebration and rank/color text, main reading CTA, practical prayer and Mass access; optional lunar/diocese labels only verified.
- Calendar: grid and list alternative, non-color-only feast markers, selected-day detail below, today button; large-font mode automatically flows into list. 
- Reader: no ads or distracting UI; 20sp base and 1.5–1.75 line height, controlled width on tablets; full Vietnamese accents, accessible headings, size/theme, edition/source, offline status. 
- Churches: list-first, map toggle, next verified service + timestamp/source, query and filter; unknown data clearly differentiated from verified. 
- Design tokens in code, light/dark/system, high contrast, 48dp/44pt targets, normal text contrast ≥4.5:1, scale to 200%, safe areas, screen-reader order, low motion. Document hover/pressed/focus/disabled/error/offline states, empty/loading, text truncation prohibited for important labels. Brand color separate from six liturgical semantic colors with label or symbol. 
- Owner picks before implementation. Claude builds one Today + Reader + Mass list actual screen set on both platforms, verifies on small device and large font. Astra supplies original vector icon if needed; no copyrighted screenshots shipped. User approval of design preview does not establish runtime usability; conduct Vietnamese older-adult task testing (see PRD). No bulk UI before Gate G1. 

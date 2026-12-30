# Stage 1 data and services report

## Status

Completed within the owned folders under `app/src/i18n`, `app/src/data`, `app/src/logic`, and `app/src/services`.

- `app/src/i18n`: `vi.ts`, `en.ts`, `use-words.ts`, key parity and language-selection tests.
- `app/src/logic`: date, Vietnam time, clock time, distance, Vietnamese search, Bible reference, and next-Mass helpers with unit tests. Calendar and liturgical rules are never computed.
- `app/src/data`: contracts, sample JSON copies, sample repositories, repositories provider, and hooks for every sample subject.
- `app/src/services`: storage with in-memory implementation, haptics, brightness, links, and interface types for unavailable native packages.
- Tests: 10 suites and 43 tests pass across the owned folders.
- `npx tsc --noEmit`: no errors.
- `npx eslint src/i18n src/data src/services src/logic`: no errors or warnings.

## Missing from the design or package setup

### Packages not installed

These packages are listed in `design/PACKAGES.md` but are not in `app/package.json`. Their runtime implementations were not written.

- `expo-sqlite`: no persistent database, content pack activation, migrations, or FTS search implementation.
- `expo-maps`: no native map view.
- `expo-location`: no foreground location permission or coordinate lookup. `src/services/location.ts` is types only.
- `expo-notifications`: no local reminder scheduling or permission flow. `src/services/reminders.ts` is types only.
- `expo-file-system`, `expo-crypto`, `expo-network`, `expo-sharing`: no resumable pack download, hash verification, network detection, or file sharing. `src/services/downloads.ts` and `src/services/network.ts` are types only.
- `expo-clipboard`: Bible and reading copy actions have no runtime clipboard service.
- `expo-web-browser`: source links open through `expo-linking`, not an in-app browser.
- `@react-native-community/datetimepicker` and `expo-dev-client`: not available.
- `expo-localization` is installed and used for the first-open language fallback.

### Missing data and contracts

- No preferences sample, contract, repository, or provider. Language, text size, page color, brightness mode, diocese selection, reminder settings, quiet hours, and download preferences have no persistence yet. `useWords` accepts an optional preferred language from the caller; without it, it uses `expo-localization` at first open.
- No feedback submission contract, endpoint, or offline queue. S13 and S30 error and offline words exist in i18n only.
- No settings-to-data wiring and no saved-state mutation hooks for notes, saved items, or download installation. Repositories expose mutation methods; the hooks currently cover reads plus note search.
- No notification runtime, no location permission wording, and no map region values.
- No preference persistence format or migration design.

### Sample content limits

- Days contain only 2026-12-30, 2026-12-31, and four dates in January 2027. Other dates intentionally exercise the missing state.
- Readings contain only 2026-12-30, 2026-12-31, and 2027-01-01. The first day has `copyAllowed: false`; 2026-12-31 has missing text.
- Feasts contain only 2026-12-31 and 2027 dates. Other years return missing.
- Hours contain only 2026-12-30; that set includes one Hour without licensed text.
- Prayers include four items, two without licensed text.
- The Bible catalog has all 73 books, but chapter text exists only for Gio-an 3 and text-missing coverage for Khai-huyen 1.
- Churches include four entries: one with full times, one verified without times (or with partial times as in the sample), one with unverified times, and one with missing times. Places include three entries. Dioceses include four entries.
- There are no structured weekday or special-day fields in sample churches. `timetableFromSchedules` maps schedule IDs ending in `-weekday`, `-sat`, and `-sun`; this convention is a repository adapter, not a schema field to rely on long term.
- Sample readings have no acclamation reading kind, and sample Mass schedules have no special-day entries.
- Sample sources are placeholders with `rightsCleared: false` for text content. No real licensed Scripture, prayer, or liturgical text is included or generated.

### Missing or assumed wording

- The design draws only the `Vừa` text-size value. Keys for Small, Large, and other sizes are not defined.
- The design does not draw a copy confirmation such as `Đã sao chép`; no separate key was added for it.
- S20 does not draw the confirmation dialog labels for deleting all data or the exact clear-notes action label. Only the drawn export, privacy, empty, and failure words exist.
- The English note that liturgical texts remain Vietnamese has no exact drawn sentence. The English copy only translates interface words.
- Some VoiceOver strings were assembled from parts using the drawn examples: timeline and day accessibility labels, chapter counts, verse counts, and reminder status labels.
- The native date-picker decision for S27 is followed at the service/contract boundary; no custom calendar picker logic is provided.
- Notification copy for reminders uses the drawn neutral phrase `Đến giờ cầu nguyện`; additional notification body wording is not specified.
- S13 status card values are data-driven. Only `Đang kiểm tra` is stored as a word.
- S16 general calendar value, translation names, download pack names, feast names, church names, source names, and place names are data, not i18n words.
- P1 sections from the boards (Mân Côi, Hàng ngày, Các Thánh, Giáo lý, Tin tức and corresponding rows) were not added to first-release i18n or contracts.

## Checks and known check output

- `npx jest src/i18n src/data src/services src/logic --runInBand`: 10 suites, 43 tests, all passed.
- `npx tsc --noEmit`: passed.
- `npx eslint src/i18n src/data src/services src/logic`: passed.
- `npm run check:layers`: fails only on orphan modules that have no consumer yet, including `src/services/haptics.ts`, `src/services/brightness.ts`, `src/services/reminders.ts`, `src/services/downloads.ts`, and `src/services/network.ts`, plus the pre-existing `src/primitives/parts/icon-paths.ts`. These services are meant to be consumed by screens or native adapters in later work.

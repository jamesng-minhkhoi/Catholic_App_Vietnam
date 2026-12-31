# Development checkpoint — December 31, 2026

This checkpoint preserves Claude's approved screen design and the in-progress implementation. It adds the next route groups rather than changing the visual direction.

## Scope implemented against sample repositories

- Previous work: Today, Calendar, daily readings, source details, welcome, date/feast pickers and reading text preferences.
- Continued: Bible catalog, testament selection, chapter picker, reading, reference/keyword search, verse bookmark/highlight, local note editor and saved list; church directory, text search, place picker and safe church details; More, Sources, Prayers and Hours reader; settings for language, theme and local data overview.
- Map, notifications, feedback/report submission, real pack downloads, diocese-specific dataset selection and related device actions are **not implemented**. These routes communicate unavailable/missing states instead of pretending to perform a service. Notes persist on local storage; additional persistence, concurrency and app restart tests are still needed for other saved state. Verse copy/share is unavailable until content permissions and implementations exist. Some design states, scroll restoration and visual/device parity remain open.
- All calendar, parish, Bible and prayer data is sample data. No content license or real Mass schedule is asserted. Real content packs and institutional validation, source timestamps, reconciliation of local dates, actual data-source restrictions, original/licensed photos, final icon, accessibility review, and real-device build/release gates are mandatory.

## Verification

- TypeScript and ESLint passed after the owner-approved transparent token and sheet height fix. Jest: 515 tests in 95 suites passed on the checkpoint after the final route/link adjustments. Dedicated reference-search and note-persistence tests were added. Run the full suite again after further changes.
- Duplication check passed after extracting the reader controls. Localization check found matching Vietnamese and English keys in the prior run.
- Existing overall release gates remain red: the transparent token for glass-sheet content was approved and fixed; architecture check still flags unconnected reminder/download service contracts. Knip flags planned/unused exports and missing direct dependency declarations. Suppression checker also flagged the existing welcome `.skip` access. Fix these properly, do not change the gate thresholds or add fake imports.
- iOS Expo Go smoke passed on a dedicated local simulator: the app bundled, loaded, runtime answered, no error was reported during the brief observation, and the welcome screen was visually inspected. Maestro verified welcome completion, Bible tab/testament chips, and opening the verse action sheet and note editor on Gio-an 3. Direct route smoke verified the sample chapter and note sheet. The first note-sheet test revealed clipped content; fixing tall sheet flex restored its title, note and auto-save label, then the original flow passed. See `app/e2e/` for replay. This is partial iOS Expo Go evidence, not a complete native build or store submission. Android and physical devices remain unverified. Expo configuration has no production iOS bundle identifier, Android package ID or linked EAS project. Those need the owner's release settings.

## Next contributor work, in order

1. Re-run all gates. Validate current navigation, search, note and preference flows on iOS and Android.
2. Finish real native map/location and notification services using the approved package list; add permission, offline, stale data and failure states with physical-device proof.
3. Replace sample repositories with source-reviewed/versioned offline content packs and verified SQLite indexes. Do not import restricted texts without written rights. Implement real pack downloads with checksum and rollback; local notes remain separate. Add jurisdiction, midnight, vigil and Tết multi-observance golden tests.
4. Complete local reading position, saved collection persistence, note export/delete confirmation, source/report moderation and feedback backend. Do not fake a successful send or download.
5. Real-device accessibility, design fidelity, localized store creative, native build identifiers/signing and release verification. This is not a store release.

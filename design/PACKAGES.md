# Packages

Approved by James on 31 December 2026. This is the full allowed list.

Minimal package list for the first release (34 P0 screens, Expo SDK 58, iOS first, Android too). Prefer Expo first-party packages. Versions: `expo install picks it` for Expo-managed packages, `check` for all others.

## Already covered in `app/package.json`

- **Native tab bar**: `expo-router` (`~58.1.2`, `NativeTabs`), `react-native-screens` (`~4.31.0`), and `expo-glass-effect` (`~58.0.6`) are already installed and cover the native iOS 26 Liquid Glass tab bar and Android bottom tabs. Verify on device whether `NativeTabs` can draw today's dynamic date inside `tab-calendar` (`../DESIGN.md`, `ASSETS.md`); if not, generate 31 static icon assets or fall back to a custom `expo-glass-effect` bar without adding a third-party tab package.
- **UI, motion, media, blur, haptics, links**: `react-native-reanimated`, `react-native-gesture-handler`, `react-native-svg`, `expo-image`, `expo-blur`, `expo-linear-gradient`, `expo-brightness`, `expo-haptics`, `expo-linking`, `@expo-google-fonts/hanken-grotesk`, and built-in `react-native` `Alert`, `Switch`, and `Share` are already in `app/package.json`.

## App

| Package | Version | Exact purpose | Screen or rule | Why `app/package.json` does not cover it | Expo Go or dev build | Licence |
|---|---|---|---|---|---|---|
| `expo-speech` | ~58.0.4 | On-device read aloud of explicitly permitted text, offline Vietnamese voice only | Owner-approved Accessibility / 2 Jan 2027 | Native TTS, not microphone or audio recording | Native rebuild | MIT |
| `expo-image-picker` | ~58.0.10 | Optional selected photo or photo-only capture for visit journal | Owner-approved Journal B / 2 Jan 2027 | OS selected-item picker and explicit camera permission | Native rebuild; camera optional, microphone blocked | MIT |
| `expo-image-manipulator` | ~58.0.16 | Re-encode selected visit photo to 2048px JPEG, validate metadata removal | Owner-approved Journal B / 2 Jan 2027 | Native image decode/re-encode | Native rebuild | MIT |
| `expo-iap` | 6.9.0 | Optional one-time consumable tips, approved by James | #12 B, More → Support | Expo SDK 58 has no built-in StoreKit or Play Billing client | Add `expo-iap` config plugin and rebuild native app. Expo Go supports preview only | MIT |
| `expo-sqlite` | expo install picks it | Local immutable `content.db` (calendar, readings, 73-book Bible, prayers, churches, FTS5 diacritic-folded search) and separate `user.db` (saved, notes, history, preferences) | T1, T2, T3, T4, S1, S3, S4, S5, S7, S8, S9, S11, S12, S14, S15, S16, S17, S19, S20, S21, S22, S24, S25, S26, S28, S29; PRD Sec 6 | No database or local FTS search package is installed | Expo Go (dev build recommended for native FTS and pack verification) | MIT |
| `expo-maps` | expo install picks it | Native map view (Apple Maps on iOS, Google Maps on Android) with custom Mass-time pill pins, user blue dot, and recenter | S11 (`Bản đồ`), DESIGN.md ("Native parts", Decision 6), PRD S06 | No map view package is installed | Needs development build | MIT |
| `expo-location` | expo install picks it | On-demand foreground GPS permission and one-shot coordinates when tapping `Gần bạn` or `Về chỗ bạn` (never background tracking) | T4, S5, S11, S12, E4, E5; DESIGN.md ("When something is missing"), PRD S06 | No geolocation or location-permission API is installed | Expo Go (dev build needed for final OS permission strings) | MIT |
| `expo-notifications` | expo install picks it | Opt-in local reminder scheduling, quiet hours, neutral lock-screen copy (`Đến giờ cầu nguyện`), and notification deep links | S7 (`Nhắc tôi`), S18 (`Lời nhắc`), DESIGN.md Decision 7, PRD S09 | No local notification scheduler is installed | Needs development build | MIT |
| `expo-file-system` | expo install picks it | Resumable offline content-pack downloads with progress, stop/retry, atomic temp-to-active swaps, free-space check, and writing note export files | S19 (`Nội dung đã tải`), S20 (`Xuất ghi chú thành tệp`), PRD Sec 6 | No file download or filesystem storage API is installed | Expo Go (dev build recommended for large pack tests) | MIT |
| `expo-crypto` | expo install picks it | SHA-256 hash verification of downloaded content packs before atomic activation | S19, PRD Sec 6 ("verify size/hash/signature/schema") | No native file hashing API is installed | Expo Go | MIT |
| `expo-network` | expo install picks it | Detect offline mode and Wi-Fi-only download rule (`Chỉ tải bằng Wi-Fi`) | T1/E2, S11/E3, S19, T4 offline notice, PRD Sec 6 | No network or Wi-Fi status API is installed | Expo Go | MIT |
| `expo-sharing` | expo install picks it | Share exported local user-notes file via native iOS/Android sheet | S20 (`Xuất ghi chú thành tệp`), PRD S09 | React Native built-in `Share` does not reliably share local files on Android | Expo Go | MIT |
| `expo-clipboard` | expo install picks it | Copy selected Bible or reading verse text (within edition rights) to system clipboard | S10 (`Sao chép`), MOTION.md (`Copy to clipboard`) | React Native removed built-in `Clipboard`; none is installed | Expo Go | MIT |
| `expo-localization` | expo install picks it | Read device locale and timezone while keeping Vietnam calendar jurisdiction independent | E1, T1, T2, S16, S25, PRD S01 and Sec 6 | No native locale or timezone API is installed | Expo Go | MIT |
| `expo-web-browser` | expo install picks it | Open canonical external source links in SFSafariViewController / Chrome Custom Tabs without losing app state | S23 (`Mở trang nguồn`), S24, PRD S04 and S06 | `expo-linking` exits the app to a full browser | Expo Go | MIT |
| `@react-native-community/datetimepicker` | expo install picks it | Native iOS and Android date and time pickers for `Chọn ngày` (if native picker is chosen) and reminder / quiet-hours times | S27 (`Chọn ngày`), S18 (`Lời nhắc`), DESIGN.md ("Native parts"), SCREENS.md (`system date picker`) | React Native has no built-in date or time picker | Expo Go (dev build recommended for exact iOS sheet styles) | MIT |
| `expo-dev-client` | expo install picks it | Run custom Expo development builds required for `expo-maps`, `expo-notifications`, and native iOS/Android verification | All native modules (S11, S18, iOS 26 Liquid Glass), PRD Sec 6 | `app/package.json` only has Expo Go runtime (`expo`) | Needs development build | MIT |

### Support release gate

Default and release builds cannot request payments. No ads, paid features, subscriptions, analytics or external verification service. From `app/`, run `EXPO_PUBLIC_SUPPORT_MODE=preview npm run ios` for a DEV-only simulator preview. Open More → Support Ngày Mới. These VND examples never reach StoreKit.

Only `EXPO_PUBLIC_SUPPORT_MODE=sandbox` in an iOS development build can request a test purchase. Rebuild with the [Expo IAP plugin](https://openiap.dev/docs/setup/framework/expo) and verify the In-App Purchase capability. Use a sandbox tester and confirm the licensed Apple app transaction reports Sandbox. The proposed consumable IDs are `ngaymoi.tip.small`, `ngaymoi.tip.medium` and `ngaymoi.tip.large`. Missing products, Expo Go, unknown environments and Android fail closed. A debug Android build alone cannot establish a Play test account.

Keep live billing disabled pending store agreements, tax and banking setup, confirmed IDs and localized prices, and device tests for cancellation, deferred approval, interrupted purchases, duplicate events and consumable completion. Before enabling production, implement trusted, transaction-specific verification and idempotent recovery across restarts, including server verification for Google Play. Review privacy before transmitting any evidence. This sandbox adapter keeps no persistent ledger and grants no entitlements.

## Checks

| Package | Version | Exact purpose | Screen or rule | Why `app/package.json` does not cover it | Expo Go or dev build | Licence |
|---|---|---|---|---|---|---|
| `eslint` | check | Static linter engine with flat config and custom local rules (no hex outside `tokens.json`, no bold font weight, no raw UI strings outside i18n, no em dashes, no unverified content literals) | DESIGN.md rules, PRD Sec 9 and G6 | `app/package.json` only runs `tsc --noEmit` | N/A (dev and CI check) | MIT |
| `eslint-config-expo` | expo install picks it | Expo first-party ESLint base rules for React Native, Expo Router, TypeScript, and React hooks, extended by custom local rules | All app screens and components | No ESLint config is installed | N/A (dev and CI check) | MIT |
| `dependency-cruiser` | check | Enforce architecture boundaries (pure domain never imports RN/UI, UI never imports raw SQLite queries directly, zero circular imports) | PRD Sec 6 layered architecture | TypeScript does not enforce architectural boundaries or block cycles | N/A (dev and CI check) | MIT |
| `jscpd` | check | Detect duplicated code across screens so shared `COMPONENTS.md` parts are reused instead of copy-pasted | COMPONENTS.md reuse rule | TypeScript and ESLint do not detect cross-file copy-paste clones | N/A (dev and CI check) | MIT |
| `knip` | check | Detect unused files, exports, types, and unused npm dependencies to keep bundle under 100 MB budget | PRD Sec 9 size budget and repo hygiene | `tsc --noEmit` allows unused files, exports, and dependencies | N/A (dev and CI check) | ISC |
| `jest` | check | Unit and integration test runner for Vietnam liturgical calendar rules, Vietnamese diacritic search/reference parser, next-Mass calculation, and pack migration | PRD Sec 9 (G2, G3, G4 unit and golden tests) | No test runner is installed | N/A (dev and CI check) | MIT |
| `jest-expo` | expo install picks it | Expo first-party Jest preset with React Native and Expo native module transforms and mocks | PRD Sec 9 unit and component tests | Plain `jest` cannot transform React Native and Expo modules | N/A (dev and CI check) | MIT |
| `@testing-library/react-native` | check | Component and accessibility test queries (roles, VoiceOver/TalkBack labels, pressed/chosen/empty/error states, 200% font reflow checks) | COMPONENTS.md state rules, PRD Sec 7 and G5 | `jest-expo` alone has no accessible component render/query API | N/A (dev and CI check) | MIT |
| `maestro` (CLI binary, installed outside npm) | check | End-to-end UI driving on iOS Simulator, Android Emulator, and real phones (first open, Today to Reading, Calendar fold, Bible search, Church map/offline, Reduce Motion) | MOTION.md ("Check on a real phone"), PRD Sec 9 (G1, G5, G8 E2E) | Jest runs only in Node and cannot drive real OS gestures, permissions, or native sheets | Needs development build (runs against installed app binary) | Apache-2.0 |

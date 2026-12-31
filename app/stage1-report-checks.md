# Stage 1 checks report

## Done

- Added `eslint.config.js` as an ESLint 9 flat config with `eslint-config-expo/flat`.
- Added local plugin `eslint-rules/index.js` with these contract rules:
  - `contract/no-raw-values`
  - `contract/no-inline-style`
  - `contract/no-raw-native`
  - `contract/no-style-prop`
  - `contract/listed-parts-only`
  - `contract/scalable-text`
  - `contract/no-forced-scheme`
  - `contract/no-raw-words`
  - `contract/screens-compose-only`
  - `contract/no-em-dash`
  - `contract/route-files-thin`
- Added shared helpers under `eslint-rules/lib/`:
  - `paths.js`, `ast.js`, `parts.js`, `style-keys.js`
  - `declarations.js`, `returns.js` for component declaration and JSX/null return detection
  - `words.js`, `word-context.js` for raw-word classification and exemptions
- Added `eslint-rules/test-utils.js` with TypeScript and JSX parsing for `RuleTester`.
- Hardened contract rules with invalid and near-miss valid RuleTester cases:
  - `no-raw-native`: blocks value imports from `react-native-gesture-handler` (including `Pressable`, `ScrollView`, `FlatList`, `Touchable*`, `GestureDetector`) and `expo-glass-effect`, `expo-blur`, `expo-linear-gradient`, `react-native-svg`, `expo-symbols`, `@expo/ui`, `react-native-screens` outside primitives, while allowing type-only imports and `StyleSheet` from `react-native` in components.
  - `listed-parts-only`: enforces one exported component matching the file name, rejects extra exported components and non-exported local components outside `src/primitives/parts/`, and rejects any subfolder under `src/components`.
  - `screens-compose-only`: screens declare only their own exported screen components; unexported capital functions returning JSX or null and local JSX helpers fail, while hooks and plain lower-case non-JSX helpers pass.
  - `no-raw-words`: scans string and template literals in screens, components, primitives and routes, including variables, JSX ternaries, object values and call arguments; exempts import paths, type literals, directives, SVG paths, `testID`, property keys, tokens and test files.
  - `no-style-prop`: rejects `containerStyle`-style props and raw React Native props types such as `ViewProps` in props declarations.
- Added `.dependency-cruiser.cjs` with forbidden rules for every layer in `CONTRACT.md`, a screens to data hooks only rule, components i18n type only rule, sample data restriction, no cycles, and no orphans except routes, tests, and config. `_layout*` files may additionally import `src/theme/use-theme`, `src/data/provider` and `src/i18n/use-words`; other routes still may not.
- Added `.jscpd.json` with threshold `0`, `minTokens` `60`, console reporter, and ignores limited to generated, tests, and sample data.
- Added `knip.json` with Expo Router entry points, project files, and no ignore fields.
- Added `scripts/check-words.mjs` and `scripts/check-suppressions.mjs`; both ran as-is and required no fixes.
- Added core ESLint rules for `@typescript-eslint/no-explicit-any`, `complexity` 10, `max-lines` 150, `max-lines-per-function` 60, sample data import restrictions, and pure logic import restrictions.

## Verification at time of report

- `npx jest eslint-rules`: PASS, 12 suites, 108 tests.
- `npx eslint eslint.config.js eslint-rules scripts`: PASS.
- `npx tsc --noEmit`: PASS.
- `npm run check:words`: PASS, 286 keys in `vi.ts` and `en.ts`.
- `npm run check:suppressions`: PASS.
- `npm run check:layers`: config loads and validates; 6 violations remain outside assigned files: 5 orphan service modules plus a new `src/primitives` circular import `glass-surface.tsx -> parts/glass-fallback.tsx -> glass-surface.tsx`.

## Second hardening pass

- Added `contract/imports-allowlist` for `src/components`, `src/screens` and `src/app`, covering static imports, `export ... from`, `export * from`, `require`, dynamic `import()` and TypeScript `import = require`:
  - `src/components`: values from `react`, `@/...`, relative project paths, and `StyleSheet` from `react-native`; type-only imports are allowed.
  - `src/screens`: values from `react`, `@/...`, relative project paths, and `expo-router`; type-only imports are allowed.
  - `src/app`: values from `react`, `expo-router` and subpaths, `@/...`, relative project paths; only `_layout` files also allow `expo-font`, `expo-splash-screen`, `@expo-google-fonts/hanken-grotesk`, `react-native-gesture-handler` and `react-native-safe-area-context`; type-only imports are allowed.
- Added `contract/no-create-element` banning `createElement`, `cloneElement`, `React.createElement`, `React.cloneElement`, aliased imports and destructured aliases in `src/components`, `src/screens` and `src/app`.
- Extended `listed-parts-only` and `screens-compose-only` to detect components assigned from any call expression (`memo`, `forwardRef`, `lazy`, `React.memo` and arbitrary wrappers) and class components, including class expressions.
- Extended `screens-compose-only` to enforce one exported component per file and exported screen names matching the file name (`today.tsx` accepts `Today` or `TodayScreen`); `index` screen files keep name-check exemption for existing tests.
- Extended `no-raw-values` to catch template colours starting with `#` hex characters even with expressions, raw numeric constants declared in the same file flowing into layout props/styles, and arithmetic of literals, while keeping `lines={2}`, `index + 1`, `count={items.length}` and fixed `StyleSheet` layout clean.
- Added invalid and valid RuleTester cases for every new rule and hardened case, keeping all existing tests.
- Verification for this pass:
  - `npx jest eslint-rules`: PASS, 14 suites, 177 tests.
  - `npx eslint eslint.config.js eslint-rules scripts`: PASS.
  - `npx tsc --noEmit`: PASS.
- Source observations (not edited, as instructed):
  - `npx eslint src/app` reports `src/app/_layout.tsx:2` `contract/imports-allowlist` for `StyleSheet` from `react-native` (not in the new app allowlist), plus existing `src/app/_layout.tsx:6` `contract/no-raw-native` for `react-native-gesture-handler` and `src/app/index.tsx:1` `contract/route-files-thin` for `@/dev/parts-page`.
  - `src/components` and `src/screens` are currently empty, so no source violations from the new allowlist rules there.

## src/primitives observations (not edited)

The hardened contract rules report no new violations in `src/primitives` at this time. `npx eslint src/primitives` still reports other-rule violations in the other builder's files:

- `avatar.tsx`, `photo.tsx`, `spinner.tsx`, `thumb.tsx`: `react-hooks/set-state-in-effect`.
- `button.tsx`: `contract/no-raw-values` (`transparent`), `max-lines-per-function`, `complexity`.
- `choice-chip.tsx`: `@typescript-eslint/no-unused-vars` (`View`), `complexity`.
- `field-error.tsx`: `react-hooks/immutability`; `parts/use-tappable.ts`: `max-lines-per-function`, `complexity`, two `react-hooks/immutability`.
- `glass-surface.tsx`: `@typescript-eslint/no-unused-vars` (`tokens`), `complexity`; plus `no-circular` from `check:layers`.
- `page-frame.tsx`, `scroll-list.tsx`, `sheet.tsx`: `complexity`.
- `radio-mark.tsx`: `max-lines-per-function`, two `react-hooks/immutability`.
- `round-button.tsx`: `max-lines-per-function`, `complexity`.
- `skeleton.tsx`: `react-hooks/immutability`.
- `slider.tsx`: `max-lines-per-function`, two `react-hooks/refs`, two `react-hooks/immutability`.

## Ignores and exceptions explained

- `eslint.config.js` ignores `node_modules/**`, `.expo/**`, `coverage/**`, and `dist/**` as non-source build output.
- `max-lines` is off for `src/data/sample/**`, `src/i18n/**`, and `src/theme/tokens.generated.ts`.
- `max-lines-per-function` is off for tests.
- `.dependency-cruiser.cjs` excludes `node_modules` from following and cruise traversal only. `no-orphans` excludes route entry files, tests, and config files only. `app-route-no-primitives` allows primitives in `_layout` files only.
- `.jscpd.json` ignores `**/node_modules/**`, `**/tokens.generated.ts`, `**/__tests__/**`, `**/*.test.*`, `**/*.spec.*`, and `**/data/sample/**`.
- `knip.json` has zero ignore fields and zero ignored dependencies.

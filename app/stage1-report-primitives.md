# Stage 1 report: theme, motion and primitives

## Status

Completed within the owned files under `app/src/theme/use-theme.tsx`, `app/src/theme/motion.ts`, `app/src/primitives`, and this report.

- Theme: `useTheme`, `ThemeScope`, token-name types, light/dark/system selection, typography conversion, and dark-mode gradient/shadow remapping.
- Motion: `mainCurve`, `swapCurve`, `durations`, `motion`, `timingConfig`, `tokenTiming`, and `useReducedMotionSafe`.
- Primitives: 33 of 35 listed parts implemented under `app/src/primitives`:
  `app-text`, `stack`, `press`, `button`, `spinner`, `small-text`, `choice-chip`, `round-button`, `search-field`, `fact-chip`, `field-error`, `grab-handle`, `group`, `helper-note`, `section-heading`, `glass-surface`, `long-text-field`, `page-frame`, `soft-edge`, `sheet`, `skeleton`, `switch`, `progress-bar`, `icon`, `radio-mark`, `avatar`, `photo`, `thumb`, `today-mark`, `user-location-dot`, `tab-bar`, `scroll-list`, and `slider`.
- Shared parts are in `app/src/primitives/parts`: icon paths for all 50 source SVGs, focus helper, tappable helper, reduced-transparency hook, button content, glass fallback, slider math, slider control hook, `raised-surface`, `picture`, and `unavailable-background`.
- Tests: eight suites, 35 tests, cover existing interactive/field primitives and the review regressions for motion, focus, raised shadows, dark scopes, TabBar, SoftEdge, Stack, and shared Picture/RaisedSurface helpers.
- Full test suite: 31 suites and 187 tests pass.
- `npx tsc --noEmit`: no errors.
- `npx eslint src/primitives src/theme`: no errors or warnings.
- `npm run check:copies`: passed with 0 clones.
- `npm run check:tokens`: passed.

## Not implemented

### Packages not installed

- `DateWheel`: `@react-native-community/datetimepicker` is not installed, so no native date/time picker wrapper was written.
- `MapCanvas`: `expo-maps` is not installed, so no native map view was written.

### Platform limitations and unverified behavior

- `TabBar` is a thin `NativeTabs` wrapper for route layouts. Native Liquid Glass appearance, badge rendering, safe-area behavior, and whether the calendar tab can draw today's date as a dynamic tab icon still need verification on device.
- `GlassSurface` uses native glass only when `Platform.OS === 'ios'` and the Liquid Glass API reports available. Otherwise it uses blur 9 with the glass gradient on iOS, and a solid fallback on Android or with Reduce Transparency. Android uses `glassFallback` over the page colour; Reduce Transparency uses the plain page colour.
- `SoftEdge` renders five token-driven progressive blur bands on iOS from `edge.progressiveBlurMaskStops` and `edge.progressiveBlurDivisors`; Reduce Transparency removes the blur bands but keeps the gradient, and Android remains gradient-only. Native system scroll-edge effects and older-Android behavior still need device verification.
- `GlassSurface`, `SoftEdge`, and `TabBar` take their scheme from `useTheme`/`ThemeScope`; legacy per-part `dark` overrides are not accepted.
- Typography uses the generated token values. Where board text mentions 17/25 while generated `type.body` supplies 17/24, the generated token was used.

## Missing or ambiguous token values

- `unavailable` has no dark values; disabled Button, ChoiceChip, and RoundButton use `color.group` (`#1C1C1E`) in dark mode as a fallback that needs approval. `switchOff` also has no dark value.
- `gradient.buttonMain` has no dark variant; the light gradient is reused in dark mode. Dark `buttonMainPressed` exists.
- `color.glassMapCardFallback` uses the same 46% white value in dark mode; it was kept as authored rather than darkened by assumption.
- `shadow.searchField` has no dark variant; the same shadow is used in dark mode.
- `SoftEdge` has no dedicated dark `rowFade` or `textFade` gradient; dark mode falls back to `gradient.edgeReaderNavFadeDark`.
- `focusRing` contains `width`, `offset`, `light`, and `dark`, but no `outlineStyle` token; `outlineStyle: 'solid'` is supplied literally around the tokenised outline width/offset/colour.
- `FieldError` splits `motion.errorShakeMs` across five legs using the local constant `SHAKE_LEGS = 5`; there is no leg-count token. Icon choice/size and vertical offset below the field still need design confirmation; the row gap uses `gap.rowAccessory`.
- `Skeleton` pulse minimum opacity is the exported local constant `SKELETON_PULSE_MIN_OPACITY = 0.4`, which needs approval and has no token. The dark skeleton colour is tokenised as `color.skeleton`.
- `RoundButton` `onPhoto` uses the raised `buttonSecond` gradient/shadow and `text` tone based on the approved photo-header controls; there is no dedicated `onPhoto` token.
- `Spinner` uses the native `ActivityIndicator`; its stroke width and rotation duration are not tokenised.
- `Slider` accessibility step announcement detail is not specified.
- Compact-button horizontal padding, search-field padding, and fact-chip padding details remain beyond the available tokens.
- Pressed-colour token for generic `Press` and `RoundButton` under Reduce Motion. `Button` and `ChoiceChip` use available pressed colours; no opacity value was invented for the other pressables.
- `RoundButton` pressed-colour token for light glass controls; `color.roundButtonDark` is the dark surface token and was not assumed to cover all light/photo states.
- ChoiceChip disabled text uses `textQuiet`; there is no dedicated disabled text token for that surface.

## Decisions worth preserving

- Raw design values are not invented in primitives. Missing values are listed above.
- `SoftEdge` layers progressive blur from low to high intensity across the token mask stops; Reduce Transparency removes blur only and never covers content with a solid page block.
- Raised shadows live on the outer wrapper together with the part radius; focus outlines are separate from the shadow.
- `useTheme` never calls `Appearance.setColorScheme`.
- Reanimated shared values are updated with `.set(...)` to satisfy the React compiler lint rules.
- Images switch to a failed state through source state rather than a synchronous effect update.
- Spinner timers are cleared on unmount.
- `TabBar` label text comes from the caller, not from a primitive-local raw word.
- Tests live under `app/src/primitives/parts/__tests__` because the write scope permits `app/src/primitives/**` and does not permit `app/src/__tests__`.
- Tests mock `react-native-reanimated` locally to avoid Worklets native initialization under Jest and use async RNTL v14 `render`/`screen` APIs.

## Check notes

- `npm run check:layers` fails before inspecting files because the existing `app-route-layer` rule in `.dependency-cruiser.cjs` contains an unsafe regular expression for the installed dependency-cruiser version.
- Full test command: `npm test`.

# Code contract

The design contract is in `../DESIGN.md` and `../design/`. It is frozen. If a value, part, package or word is missing: stop and report it. Never invent one.

## Layers (imports go down only)

| Folder | Holds | May import |
|---|---|---|
| `src/app` | Route files. Each only opens one screen, under 20 lines | screens, navigation setup in `src/app/_layout*` may also use primitives, `src/theme/use-theme`, `src/data/provider` and `src/i18n/use-words` |
| `src/screens/<name>` | Puts shared components and primitives together. No styles, no numbers, no raw words | components, primitives (not `primitives/parts`), data hooks, i18n |
| `src/components` | The "Shared components" list in `COMPONENTS.md`, one file per name | primitives, theme, i18n types |
| `src/primitives` | The "Primitives" and "Base primitives" lists, one file per name. The only place for raw React Native, Expo UI and Reanimated views | theme, services |
| `src/theme` | `tokens.generated.ts`, `use-theme.ts`, `motion.ts` | nothing above |
| `src/data` | Contracts (types), repositories, hooks. Sample data only in `src/data/sample` and read only by the sample repository | logic, services |
| `src/logic` | Pure functions: dates, search, next Mass. No React, no Expo | nothing |
| `src/services` | One file per phone feature: haptics, brightness, location, reminders, storage, network, links | theme never, Expo packages yes |
| `src/i18n` | `vi.ts`, `en.ts` with the same keys, `use-words.ts` | expo-localization |

`src/dev` holds the parts page (route `dev-parts`), for checking parts by eye. It may import primitives, components and theme. Nothing else imports it, and it is removed before release.

Components never import data or services: they get values and callbacks as props. Screens never import theme, or the helpers in `primitives/parts`.

## Tokens

- `npm run tokens` runs `scripts/build-tokens.mjs` and writes `src/theme/tokens.generated.ts` from `../design/tokens.json`. Never edited by hand. `npm run check` fails if it is out of date.
- `useTheme()` returns `{ dark, color, type, font, radius, size, edge, space, gap, padding, blur, gradient, shadow, motion }`. Colours are already picked for light or dark. `useTheme` follows the phone's mode. `<ThemeScope mode="dark">` makes a part always dark (agenda, night prayer). Nothing calls `Appearance.setColorScheme`.
- Types export the names: `ColorName`, `TypeName`, `SpaceName`, `RadiusName`, `SizeName`, `GradientName`, `ShadowName`. `space` is named `s2 s4 s8 s12 s16 s20 s24 s32`.
- `motion.ts` turns motion tokens into Reanimated timing and gives `useReducedMotionSafe()`.

## Primitives and components

- Named export, same name as the file (`Button` in `button.tsx`), props type `ButtonProps`.
- Props are token names, content, state and callbacks. Never `style`, a colour, a number for size, or `any`.
- Styles: `StyleSheet.create` for fixed layout, `useTheme()` for values. An object made in render is allowed only in primitives and components, for animation, safe areas, measured sizes and the reader's text size.
- Every tap part: 44 minimum, role, spoken name, state. Pressed within 100 ms. Focus ring. Reduced motion respected.
- Text grows with the phone's setting. No `allowFontScaling={false}`, no `maxFontSizeMultiplier`, except the fixed marks named in `DESIGN.md` (TodayMark, tab bar).
- One job per part. Under 150 lines a file, 60 a function, complexity 10.

## Words

- Every word on screen comes from `src/i18n`. No Vietnamese or English text in components or screens.
- No em dashes. "Kinh Sáng" and "Kinh Tối" only for Giờ Kinh.

## Checks: `npm run check`

tokens up to date, `tsc`, ESLint with `eslint-rules/`, dependency-cruiser, jscpd, knip, Jest. Nothing may be switched off with a comment. Files that builders may never edit: `eslint-rules/`, `eslint.config.js`, `.dependency-cruiser.cjs`, `.jscpd.json`, `knip.json`, `scripts/`, this file, `../design/`.

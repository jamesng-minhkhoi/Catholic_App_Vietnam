const { createTester } = require('../test-utils');
const rule = require('../rules/imports-allowlist');

createTester().run('imports-allowlist', rule, {
  valid: [
    {
      code: 'import { useState, type ReactNode } from "react"; export const A = () => null;',
      filename: 'src/components/row.tsx',
    },
    {
      code: 'import { Row } from "@/components/row"; import { helper } from "./helper"; export const FactLine = () => null;',
      filename: 'src/components/fact-line.tsx',
    },
    {
      code: 'import { StyleSheet, type ViewStyle } from "react-native"; export const s = StyleSheet.create({});',
      filename: 'src/components/row.tsx',
    },
    {
      code: 'import type { ViewStyle } from "react-native"; export type X = ViewStyle;',
      filename: 'src/components/row.tsx',
    },
    {
      code: 'import type { ReactNode } from "react"; export type X = ReactNode;',
      filename: 'src/screens/today.tsx',
    },
    {
      code: 'import { useState } from "react"; import { router } from "expo-router"; import { Row } from "@/components/row"; export function Today() { return null; }',
      filename: 'src/screens/today.tsx',
    },
    {
      code: 'import { Stack } from "expo-router"; import { router } from "expo-router/build/imperative-api"; import { X } from "@/screens/x"; export default function Layout() { return null; }',
      filename: 'src/app/_layout.tsx',
    },
    {
      code: 'import { useFonts } from "expo-font"; import * as SplashScreen from "expo-splash-screen"; import { HankenGrotesk_400Regular } from "@expo-google-fonts/hanken-grotesk"; import { GestureHandlerRootView } from "react-native-gesture-handler"; import { SafeAreaProvider } from "react-native-safe-area-context"; export default function Layout() { return null; }',
      filename: 'src/app/_layout.tsx',
    },
    {
      code: 'import { router } from "expo-router"; import { HomeScreen } from "../screens/home"; export default HomeScreen;',
      filename: 'src/app/index.tsx',
    },
    {
      code: 'export { HomeScreen } from "../screens/home";',
      filename: 'src/app/index.tsx',
    },
  ],
  invalid: [
    {
      code: "import { tokens } from '@/theme/tokens.generated'; export const a = tokens;",
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: "import { tokens } from '../../theme/tokens.generated'; export const a = tokens;",
      filename: 'src/screens/home/index.tsx',
      errors: 1,
    },
    {
      code: 'import { View } from "react-native"; export const A = () => null;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'export { View as FactLine } from "react-native";',
      filename: 'src/components/fact-line.tsx',
      errors: 1,
    },
    {
      code: 'import View from "react-native/Libraries/Components/View/View"; export const A = () => null;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'import { StyleSheet, View } from "react-native"; export const A = () => null;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'const View = require("react-native"); export const A = () => null;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'export const load = () => import("expo-image");',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'import { router } from "expo-router"; export const A = () => null;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'import image from "@assets/hero"; export const A = () => null;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'import { StyleSheet } from "react-native"; export function Today() { return null; }',
      filename: 'src/screens/today.tsx',
      errors: 1,
    },
    {
      code: 'import { Image } from "expo-image"; export function Today() { return null; }',
      filename: 'src/screens/today.tsx',
      errors: 1,
    },
    {
      code: 'const RN = require("react-native"); export function Today() { return null; }',
      filename: 'src/screens/today.tsx',
      errors: 1,
    },
    {
      code: 'export { View } from "react-native";',
      filename: 'src/screens/today.tsx',
      errors: 1,
    },
    {
      code: 'import { useFonts } from "expo-font"; export default function Route() { return null; }',
      filename: 'src/app/index.tsx',
      errors: 1,
    },
    {
      code: 'import { StyleSheet } from "react-native"; export default function Route() { return null; }',
      filename: 'src/app/index.tsx',
      errors: 1,
    },
    {
      code: 'import { Image } from "expo-image"; export default function Layout() { return null; }',
      filename: 'src/app/_layout.tsx',
      errors: 1,
    },
    {
      code: 'import { SafeAreaProvider } from "react-native-safe-area-context"; export default function Route() { return null; }',
      filename: 'src/app/index.tsx',
      errors: 1,
    },
    {
      code: 'const fonts = require("expo-font"); export default function Route() { return null; }',
      filename: 'src/app/index.tsx',
      errors: 1,
    },
  ],
});

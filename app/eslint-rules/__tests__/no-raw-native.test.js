const { createTester } = require('../test-utils');
const rule = require('../rules/no-raw-native');

createTester().run('no-raw-native', rule, {
  valid: [
    {
      code: 'import { Platform, StyleSheet, type ViewStyle } from "react-native"; export const os = Platform.OS;',
      filename: 'src/components/row.tsx',
    },
    {
      code: 'import { Text } from "react-native"; import { Image } from "expo-image"; export const A = () => null;',
      filename: 'src/primitives/app-text.tsx',
    },
    {
      code: 'import type { View, ViewStyle } from "react-native"; export const a: ViewStyle = {};',
      filename: 'src/components/row.tsx',
    },
    {
      code: 'import { Easing, withTiming } from "react-native-reanimated"; export const e = Easing.ease;',
      filename: 'src/theme/motion.ts',
    },
    {
      code: 'import type { Pressable, GestureDetector } from "react-native-gesture-handler"; export const A = () => null;',
      filename: 'src/components/row.tsx',
    },
    {
      code: 'import type { BlurView } from "expo-blur"; import type { SymbolView } from "expo-symbols"; import type { Host } from "@expo/ui"; import type { Screen } from "react-native-screens"; export const A = () => null;',
      filename: 'src/components/row.tsx',
    },
    {
      code: 'import { StyleSheet } from "react-native"; export const s = StyleSheet.create({});',
      filename: 'src/components/row.tsx',
    },
  ],
  invalid: [
    {
      code: 'import { View } from "react-native"; export const A = () => null;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'import { Platform } from "react-native"; export const os = Platform.OS;',
      filename: 'src/screens/home/index.tsx',
      errors: 1,
    },
    {
      code: 'import { Image } from "expo-image"; export const A = () => null;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'import Animated from "react-native-reanimated"; export const A = () => <Animated.View />;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'import { Pressable } from "react-native-gesture-handler"; export const A = () => null;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'import { Pressable } from "react-native-gesture-handler"; export const A = () => null;',
      filename: 'src/screens/home/index.tsx',
      errors: 1,
    },
    {
      code: 'import { ScrollView } from "react-native-gesture-handler"; export const A = () => null;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'import { FlatList } from "react-native-gesture-handler"; export const A = () => null;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'import { TouchableOpacity } from "react-native-gesture-handler"; export const A = () => null;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'import { GestureDetector } from "react-native-gesture-handler"; export const A = () => null;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'import { GlassView } from "expo-glass-effect"; export const A = () => null;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'import { BlurView } from "expo-blur"; export const A = () => null;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'import { LinearGradient } from "expo-linear-gradient"; export const A = () => null;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'import Svg from "react-native-svg"; export const A = () => null;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'import { SymbolView } from "expo-symbols"; export const A = () => null;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'import { Host } from "@expo/ui"; export const A = () => null;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'import { Screen } from "react-native-screens"; export const A = () => null;',
      filename: 'src/screens/home/index.tsx',
      errors: 1,
    },
  ],
});

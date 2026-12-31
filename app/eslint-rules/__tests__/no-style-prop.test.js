const { createTester } = require('../test-utils');
const rule = require('../rules/no-style-prop');

createTester().run('no-style-prop', rule, {
  valid: [
    {
      code: 'export type AppTextProps = { type?: "body" | "label"; children: string };',
      filename: 'src/primitives/app-text.tsx',
    },
    {
      code: 'export interface RowProps { title: string; onPress: () => void }',
      filename: 'src/components/row.tsx',
    },
    {
      code: 'export type FactLineProps = { a: string; label: string }; export function FactLine() { return null; }',
      filename: 'src/components/fact-line.tsx',
    },
  ],
  invalid: [
    {
      code: 'export type AppTextProps = { style?: string };',
      filename: 'src/primitives/app-text.tsx',
      errors: 1,
    },
    {
      code: 'export interface RowProps { color: string; fontSize?: number }',
      filename: 'src/components/row.tsx',
      errors: 2,
    },
    {
      code: 'export type ButtonProps = { label: any };',
      filename: 'src/primitives/button.tsx',
      errors: 1,
    },
    {
      code: 'import type { ViewStyle } from "react-native"; export type FactLineProps = { containerStyle?: ViewStyle }; export function FactLine() { return null; }',
      filename: 'src/components/fact-line.tsx',
      errors: 1,
    },
    {
      code: 'import type { ViewProps } from "react-native"; export type FactLineProps = ViewProps & { a: string }; export function FactLine() { return null; }',
      filename: 'src/components/fact-line.tsx',
      errors: 1,
    },
  ],
});

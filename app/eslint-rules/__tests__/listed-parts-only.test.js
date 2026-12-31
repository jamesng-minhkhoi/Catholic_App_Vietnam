const { createTester } = require('../test-utils');
const rule = require('../rules/listed-parts-only');

createTester().run('listed-parts-only', rule, {
  valid: [
    {
      code: 'export function AppText() { return null; }',
      filename: 'src/primitives/app-text.tsx',
    },
    {
      code: 'export const Empty = () => null;',
      filename: 'src/components/empty.tsx',
    },
    {
      code: 'export const format = (value: number) => value;',
      filename: 'src/primitives/parts/format.ts',
    },
    {
      code: 'export function FactLine() { return null; } const format = (value: number) => value;',
      filename: 'src/components/fact-line.tsx',
    },
    {
      code: 'function SecretBox() { return null; } export const format = (value: number) => value;',
      filename: 'src/primitives/parts/format.ts',
    },
  ],
  invalid: [
    {
      code: 'export const Button = () => null;',
      filename: 'src/components/button.tsx',
      errors: 1,
    },
    {
      code: 'export const NotAPart = () => null;',
      filename: 'src/primitives/not-a-part.tsx',
      errors: 1,
    },
    {
      code: 'export const Other = () => null;',
      filename: 'src/primitives/app-text.tsx',
      errors: 1,
    },
    {
      code: 'export * from "./app-text";',
      filename: 'src/primitives/index.ts',
      errors: 1,
    },
    {
      code: 'export function FactLine() { return null; } export function SecretBox() { return null; }',
      filename: 'src/components/fact-line.tsx',
      errors: 1,
    },
    {
      code: 'export function FactLine() { return null; } function SecretBox() { return null; }',
      filename: 'src/components/fact-line.tsx',
      errors: 1,
    },
    {
      code: 'export function AppText() { return null; } function SecretBox() { return null; }',
      filename: 'src/primitives/app-text.tsx',
      errors: 1,
    },
    {
      code: 'export function SecretBox() { return null; }',
      filename: 'src/components/parts/secret-box.tsx',
      errors: 1,
    },
    {
      code: 'export function SecretBox() { return null; }',
      filename: 'src/components/helpers/secret-box.tsx',
      errors: 1,
    },
    {
      code: 'import { memo } from "react"; export const FactLine = memo(function FactLine() { return null; }); export function SecretBox() { return null; }',
      filename: 'src/components/fact-line.tsx',
      errors: 1,
    },
    {
      code: 'import { memo } from "react"; export const FactLine = () => null; const Card = memo(function Card() { return null; });',
      filename: 'src/components/fact-line.tsx',
      errors: 1,
    },
    {
      code: 'import { forwardRef } from "react"; export const FactLine = () => null; const Card = forwardRef(function Card(props, ref) { return null; });',
      filename: 'src/components/fact-line.tsx',
      errors: 1,
    },
    {
      code: 'import { lazy } from "react"; export const FactLine = () => null; const Lazy = lazy(() => import("./secret"));',
      filename: 'src/components/fact-line.tsx',
      errors: 1,
    },
    {
      code: 'export const FactLine = () => null; const Card = connect(function Card() { return null; });',
      filename: 'src/components/fact-line.tsx',
      errors: 1,
    },
    {
      code: 'export class FactLine extends Component { render() { return null; } }',
      filename: 'src/components/fact-line.tsx',
      errors: 1,
    },
    {
      code: 'export function FactLine() { return null; } class SecretBox extends Component { render() { return null; } }',
      filename: 'src/components/fact-line.tsx',
      errors: 1,
    },
    {
      code: 'export class AppText extends Component { render() { return null; } }',
      filename: 'src/primitives/app-text.tsx',
      errors: 1,
    },
  ],
});

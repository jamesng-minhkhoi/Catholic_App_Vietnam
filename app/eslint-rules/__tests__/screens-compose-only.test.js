const { createTester } = require('../test-utils');
const rule = require('../rules/screens-compose-only');

createTester().run('screens-compose-only', rule, {
  valid: [
    {
      code: 'export function Today() { return <View />; }',
      filename: 'src/screens/home/index.tsx',
    },
    {
      code: 'export function Today() { return null; } function useLabel() { return null; } function format(value: number) { return value; }',
      filename: 'src/screens/home/index.tsx',
    },
    {
      code: 'function MyCard() { return null; } export const A = () => null;',
      filename: 'src/components/row.tsx',
    },
    {
      code: 'export function Today() { return <View />; }',
      filename: 'src/screens/today.tsx',
    },
    {
      code: 'export function TodayScreen() { return <View />; }',
      filename: 'src/screens/today.tsx',
    },
    {
      code: 'export function Today() { return <View />; } export type TodayProps = { a: string };',
      filename: 'src/screens/today.tsx',
    },
    {
      code: 'import { memo } from "react"; export const Today = memo(function Today() { return <View />; });',
      filename: 'src/screens/today.tsx',
    },
  ],
  invalid: [
    {
      code: 'export function Today() { return null; } function MyCard() { return null; }',
      filename: 'src/screens/home/index.tsx',
      errors: 1,
    },
    {
      code: 'export function Today() { return <View />; } const MyCard = () => <View />;',
      filename: 'src/screens/home/index.tsx',
      errors: 1,
    },
    {
      code: 'export function Today() { return <View />; } function renderCard() { return <View />; }',
      filename: 'src/screens/home/index.tsx',
      errors: 1,
    },
    {
      code: 'export function Today() { return <View />; } export function PrettyCard() { return <View />; }',
      filename: 'src/screens/today.tsx',
      errors: 1,
    },
    {
      code: 'export const Today = () => <View />; export const PrettyCard = () => <View />;',
      filename: 'src/screens/today.tsx',
      errors: 1,
    },
    {
      code: 'export function PrettyCard() { return <View />; }',
      filename: 'src/screens/today.tsx',
      errors: 1,
    },
    {
      code: 'import { memo } from "react"; export function Today() { return <View />; } const Card = memo(function Card() { return <View />; });',
      filename: 'src/screens/today.tsx',
      errors: 1,
    },
    {
      code: 'import { forwardRef } from "react"; export function Today() { return <View />; } const Card = forwardRef(function Card(props, ref) { return <View />; });',
      filename: 'src/screens/today.tsx',
      errors: 1,
    },
    {
      code: 'import { lazy } from "react"; export function Today() { return <View />; } const Lazy = lazy(() => import("./card"));',
      filename: 'src/screens/today.tsx',
      errors: 1,
    },
    {
      code: 'export function Today() { return <View />; } const Card = connect(function Card() { return <View />; });',
      filename: 'src/screens/today.tsx',
      errors: 1,
    },
    {
      code: 'export class Today extends Component { render() { return <View />; } }',
      filename: 'src/screens/today.tsx',
      errors: 1,
    },
    {
      code: 'export function Today() { return <View />; } class Card extends Component { render() { return <View />; } }',
      filename: 'src/screens/today.tsx',
      errors: 1,
    },
    {
      code: 'export default function PrettyCard() { return <View />; }',
      filename: 'src/screens/today.tsx',
      errors: 1,
    },
    {
      code: 'import { memo } from "react"; export default memo(function Card() { return <View />; });',
      filename: 'src/screens/today.tsx',
      errors: 1,
    },
  ],
});

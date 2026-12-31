const { createTester } = require('../test-utils');
const rule = require('../rules/no-raw-values');

createTester().run('no-raw-values', rule, {
  valid: [
    {
      code: 'export const A = ({ now }) => <Box background={now ? "red" : "iconMuted"} />;',
      filename: 'src/components/hour-row.tsx',
    },
    {
      code: 'export const A = ({ now }) => <AppText tone={now ? "red" : "text"} />;',
      filename: 'src/components/hour-row.tsx',
    },
    {
      code: 'export const tokens = { color: "#D42F17", width: 12 };',
      filename: 'src/theme/tokens.generated.ts',
    },
    {
      code: 'export const box = { flex: 2, width: 0, margin: 1, top: -1 };',
      filename: 'src/primitives/stack.tsx',
    },
    {
      code: "export type VestmentColor = 'white' | 'red' | 'green';",
      filename: 'src/data/contracts/days.ts',
    },
    {
      code: 'export const A = () => <AppText lines={2} />;',
      filename: 'src/components/row.tsx',
    },
    {
      code: 'export const A = ({ index }) => <AppText>{index + 1}</AppText>;',
      filename: 'src/components/row.tsx',
    },
    {
      code: 'export const A = ({ index }) => <Row key={index + 1} />;',
      filename: 'src/components/row.tsx',
    },
    {
      code: 'export const A = ({ items }) => <List count={items.length} />;',
      filename: 'src/components/row.tsx',
    },
    {
      code: 'export const styles = StyleSheet.create({ row: { flexDirection: "row", flex: 1 } });',
      filename: 'src/components/row.tsx',
    },
  ],
  invalid: [
    {
      code: 'const TONE = `red`; export const A = () => <AppText tone={TONE} />;',
      filename: 'src/components/hour-row.tsx',
      errors: 1,
    },
    {
      code: 'export const A = () => <AppText color="red" />;',
      filename: 'src/components/hour-row.tsx',
      errors: 1,
    },
    {
      code: 'export const box = { color: "#D42F17" };',
      filename: 'src/screens/home/index.tsx',
      errors: 1,
    },
    {
      code: 'export const box = { padding: 12 };',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'export const A = ({ x }) => <View color={`#ff${x}`} />;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'const m = 13; export const A = () => <Stack gap={m} />;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'export const A = () => <Stack gap={6 + 7} />;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'const m = 13; export const styles = StyleSheet.create({ row: { gap: m } });',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
  ],
});

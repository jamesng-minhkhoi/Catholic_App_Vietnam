const { createTester } = require('../test-utils');
const rule = require('../rules/no-raw-words');

createTester().run('no-raw-words', rule, {
  valid: [
    {
      code: 'export const A = ({ words }) => <Button label={words.go} accessibilityLabel={words.go} />;',
      filename: 'src/screens/home/index.tsx',
    },
    {
      code: 'export const Row = ({ label }) => <Pressable accessibilityRole="button" label={label} />;',
      filename: 'src/components/row.tsx',
    },
    {
      code: 'import { A } from "./Hôm nay"; export const B = () => <A />;',
      filename: 'src/screens/home/index.tsx',
    },
    {
      code: 'export type Label = "Hôm nay";',
      filename: 'src/primitives/button.tsx',
    },
    {
      code: '"use no memo"; export const A = () => null;',
      filename: 'src/screens/home/index.tsx',
    },
    {
      code: 'export const Icon = () => <Path d="M12 2L3 4" />;',
      filename: 'src/primitives/icon.tsx',
    },
    {
      code: 'export const A = () => <View testID="Trang chủ" />;',
      filename: 'src/screens/home/index.tsx',
    },
    {
      code: 'const x = { "space-between": 1, main: "main" }; const align = "space-between"; export { x, align };',
      filename: 'src/components/row.tsx',
    },
    {
      code: 'export const A = () => <Text>Xin chào</Text>;',
      filename: 'src/screens/home/index.test.tsx',
    },
  ],
  invalid: [
    {
      code: 'export const A = () => <Empty retryLabel="Retry" />;',
      filename: 'src/screens/home/index.tsx',
      errors: 1,
    },
    {
      code: 'export const A = () => <Row detail="Saved" />;',
      filename: 'src/screens/home/index.tsx',
      errors: 1,
    },
    {
      code: 'export const Row = () => <Button label="Gửi" />;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'export const A = () => <Text>Xin chào</Text>;',
      filename: 'src/screens/home/index.tsx',
      errors: 1,
    },
    {
      code: 'export const A = () => <Button title={"Xin chào"} />;',
      filename: 'src/primitives/button.tsx',
      errors: 1,
    },
    {
      code: 'export const A = () => <Text>{"Xin chào"}</Text>;',
      filename: 'src/screens/home/index.tsx',
      errors: 1,
    },
    {
      code: "const a = 'Hôm nay có lễ'; export { a };",
      filename: 'src/screens/home/index.tsx',
      errors: 1,
    },
    {
      code: 'export const A = ({ a }) => <Text>{a ? "Có" : "Không"}</Text>;',
      filename: 'src/components/row.tsx',
      errors: 2,
    },
    {
      code: 'const labels = { greeting: "Xin chào" }; export { labels };',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'declare function announce(value: string): void; announce("Xin chào"); export {};',
      filename: 'src/screens/home/index.tsx',
      errors: 1,
    },
    {
      code: 'export const A = () => <Text>Okay</Text>;',
      filename: 'src/screens/home/index.tsx',
      errors: 1,
    },
    {
      code: 'export const A = () => <Text>{"Okay"}</Text>;',
      filename: 'src/screens/home/index.tsx',
      errors: 1,
    },
    {
      code: 'export const A = () => <Pressable accessibilityLabel="Close" />;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'export const A = () => <Pressable accessibilityHint="Close" />;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'export const A = () => <TextInput placeholder="Search" />;',
      filename: 'src/primitives/search-field.tsx',
      errors: 1,
    },
    {
      code: 'export const A = () => <Button label="Close" />;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'export const A = () => <Button title="Close" />;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'const x = 1; const a = `Hôm nay có ${x} lễ`; export { a };',
      filename: 'src/screens/home/index.tsx',
      errors: 1,
    },
    {
      code: 'export const A = () => <Text>{`Okay`}</Text>;',
      filename: 'src/screens/home/index.tsx',
      errors: 1,
    },
  ],
});

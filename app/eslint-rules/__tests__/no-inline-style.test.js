const { createTester } = require('../test-utils');
const rule = require('../rules/no-inline-style');

createTester().run('no-inline-style', rule, {
  valid: [
    {
      code: 'export const A = () => <View style={styles.box} />;',
      filename: 'src/screens/home/index.tsx',
    },
    {
      code: 'export const A = () => <View style={{ flex: 1 }} />;',
      filename: 'src/components/row.tsx',
    },
  ],
  invalid: [
    {
      code: 'export const A = () => <View style={{ flex: 1 }} />;',
      filename: 'src/screens/home/index.tsx',
      errors: 1,
    },
    {
      code: 'export const A = () => <View style={[{ flex: 1 }]} />;',
      filename: 'src/app/index.tsx',
      errors: 1,
    },
  ],
});

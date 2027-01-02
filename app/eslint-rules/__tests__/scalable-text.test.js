const { createTester } = require('../test-utils');
const rule = require('../rules/scalable-text');

createTester().run('scalable-text', rule, {
  valid: [
    { code: 'const displayHeadingScale = { maxFontSizeMultiplier: 2 };', filename: 'src/primitives/parts/text-scale-context.ts' },
    {
      code: 'const illustration = { maxFontSizeMultiplier: 1 };',
      filename: 'src/primitives/welcome-frame.tsx',
    },
    {
      code: 'export const A = () => <Text maxFontSizeMultiplier={1.2} allowFontScaling={false} />;',
      filename: 'src/primitives/today-mark.tsx',
    },
    {
      code: 'export const A = () => <Text maxFontSizeMultiplier={1.5} />;',
      filename: 'src/primitives/tab-bar.tsx',
    },
    {
      code: 'export const A = () => <Text allowFontScaling={true} />;',
      filename: 'src/primitives/app-text.tsx',
    },
  ],
  invalid: [
    { code: 'const bad = { maxFontSizeMultiplier: 1 };', filename: 'src/primitives/parts/text-scale-context.ts', errors: 1 },
    {
      code: 'const illustration = { maxFontSizeMultiplier: 1 };',
      filename: 'src/primitives/app-text.tsx',
      errors: 1,
    },
    {
      code: 'const scaling = false; export const A = () => <Text allowFontScaling={scaling} />;',
      filename: 'src/primitives/app-text.tsx',
      errors: 1,
    },
    {
      code: 'export const A = () => <Text allowFontScaling={false} />;',
      filename: 'src/primitives/app-text.tsx',
      errors: 1,
    },
    {
      code: 'export const A = () => <Text maxFontSizeMultiplier={1.2} />;',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'export const A = () => <Text allowFontScaling={false} />;',
      filename: 'src/components/today-mark.tsx',
      errors: 1,
    },
  ],
});

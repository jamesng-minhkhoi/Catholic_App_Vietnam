const { createTester } = require('../test-utils');
const rule = require('../rules/no-type-casts');

const filename = 'src/components/row.tsx';

createTester().run('no-type-casts', rule, {
  valid: [
    { code: "export const align = 'center' as const;", filename },
    { code: "export const a = b as string;", filename: 'src/logic/a.ts' },
    { code: "const m = x as unknown;", filename: 'src/components/__tests__/row.test.tsx' },
  ],
  invalid: [
    { code: "const TONE = ('re' + 'd') as ColorName;", filename, errors: 1 },
    { code: "const a = value!;", filename, errors: 1 },
    { code: "const a = value as unknown as ColorName;", filename: 'src/screens/home/index.tsx', errors: 2 },
  ],
});

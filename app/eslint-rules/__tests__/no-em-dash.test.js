const { createTester } = require('../test-utils');
const rule = require('../rules/no-em-dash');

createTester().run('no-em-dash', rule, {
  valid: [
    {
      code: 'const dash = "a - b";',
      filename: 'src/i18n/vi.ts',
    },
    {
      code: 'const text = `hello world`;',
      filename: 'src/i18n/en.ts',
    },
  ],
  invalid: [
    {
      code: "const bad = '\\u2014';",
      filename: 'src/i18n/vi.ts',
      errors: 1,
    },
    {
      code: 'const bad = `hello \\u2014 world`;',
      filename: 'src/i18n/en.ts',
      errors: 1,
    },
  ],
});

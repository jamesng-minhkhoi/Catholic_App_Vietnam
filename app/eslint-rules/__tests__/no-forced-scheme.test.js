const { createTester } = require('../test-utils');
const rule = require('../rules/no-forced-scheme');

createTester().run('no-forced-scheme', rule, {
  valid: [
    {
      code: 'export const mode = useColorScheme();',
      filename: 'src/theme/use-theme.ts',
    },
    {
      code: 'export const dark = false;',
      filename: 'src/screens/home/index.tsx',
    },
  ],
  invalid: [
    {
      code: 'Appearance.setColorScheme("dark");',
      filename: 'src/theme/use-theme.ts',
      errors: 1,
    },
    {
      code: 'import { Appearance } from "react-native"; Appearance.setColorScheme("light");',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
  ],
});

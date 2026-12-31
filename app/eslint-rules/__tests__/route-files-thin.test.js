const { createTester } = require('../test-utils');
const rule = require('../rules/route-files-thin');

const longCode = 'import { HomeScreen } from "@/screens/home";\n' + '\n'.repeat(20) + 'export default HomeScreen;';

createTester().run('route-files-thin', rule, {
  valid: [
    {
      code: 'import { HomeScreen } from "@/screens/home";\nexport default function Route() { return <HomeScreen />; }',
      filename: 'src/app/index.tsx',
    },
    {
      code: 'import { router } from "expo-router";\nimport { SettingsScreen } from "../screens/settings";\nexport default () => <SettingsScreen />;',
      filename: 'src/app/settings.tsx',
    },
  ],
  invalid: [
    {
      code: 'import { View } from "react-native";\nexport default () => <View />;',
      filename: 'src/app/index.tsx',
      errors: 1,
    },
    {
      code: longCode,
      filename: 'src/app/index.tsx',
      errors: 1,
    },
  ],
});

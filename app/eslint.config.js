const expoConfig = require('eslint-config-expo/flat');
const contract = require('./eslint-rules');

const SOURCE_FILES = ['**/*.{js,jsx,ts,tsx}'];
const SRC_FILES = ['src/**/*.{js,jsx,ts,tsx}'];

const NODE_TEST_GLOBALS = {
  module: 'readonly',
  exports: 'writable',
  require: 'readonly',
  process: 'readonly',
  console: 'readonly',
  __dirname: 'readonly',
  __filename: 'readonly',
  describe: 'readonly',
  test: 'readonly',
  it: 'readonly',
  expect: 'readonly',
  jest: 'readonly',
  beforeEach: 'readonly',
  afterEach: 'readonly',
};

const sampleDataPatterns = ['@/data', '**/data', '../data', '.', '..', '../..', '../../..'].flatMap((root) => [
  `${root}/sample`,
  `${root}/sample/**`,
]);

module.exports = [
  ...expoConfig,
  {
    ignores: ['node_modules/**', '.expo/**', 'coverage/**', 'dist/**'],
  },
  {
    files: ['eslint.config.js', 'eslint-rules/**/*.js', 'scripts/**/*.mjs', '**/__tests__/**/*.js'],
    languageOptions: {
      globals: NODE_TEST_GLOBALS,
    },
  },
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
  {
    files: SOURCE_FILES,
    plugins: { contract },
    rules: {
      complexity: ['error', 10],
      'max-lines': ['error', { max: 150 }],
      'max-lines-per-function': ['error', { max: 60 }],
      'contract/no-em-dash': 'error',
    },
  },
  {
    files: ['src/data/sample/**', 'src/i18n/**', 'src/theme/tokens.generated.ts'],
    rules: {
      'max-lines': 'off',
    },
  },
  {
    files: ['**/__tests__/**/*.{js,jsx,ts,tsx}', '**/*.test.{js,jsx,ts,tsx}', '**/*.spec.{js,jsx,ts,tsx}'],
    rules: {
      'max-lines-per-function': 'off',
    },
  },
  {
    files: SRC_FILES,
    rules: {
      'contract/floating-surface': 'error',
      'contract/no-raw-values': 'error',
      'contract/no-inline-style': 'error',
      'contract/no-raw-native': 'error',
      'contract/no-style-prop': 'error',
      'contract/listed-parts-only': 'error',
      'contract/scalable-text': 'error',
      'contract/no-forced-scheme': 'error',
      'contract/no-raw-words': 'error',
      'contract/screens-compose-only': 'error',
      'contract/route-files-thin': 'error',
      'contract/imports-allowlist': 'error',
      'contract/no-create-element': 'error',
      'contract/no-type-casts': 'error',
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: sampleDataPatterns,
              message: 'Only the sample repositories may read sample data.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/data/{repositories,sample}/**/*.{js,jsx,ts,tsx}'],
    rules: {
      'no-restricted-imports': 'off',
    },
  },
  {
    files: ['src/logic/**/*.{js,jsx,ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                'react',
                'react/*',
                'react-native',
                'react-native/*',
                'react-native-*',
                'expo',
                'expo-*',
                'expo/*',
                'expo-router',
                'expo-router/*',
                '@expo/*',
                ...sampleDataPatterns,
              ],
              message: 'Logic is pure: no React, no Expo, no sample data.',
            },
          ],
        },
      ],
    },
  },
  {
    // Tests sit beside the components they check. Test files only.
    files: ['src/components/__tests__/*.test.tsx'],
    rules: { 'contract/listed-parts-only': 'off', 'contract/imports-allowlist': 'off' },
  },
  {
    // The development-only parts page. Two named files, nothing else.
    files: ['src/app/dev-parts.tsx'],
    rules: { 'contract/route-files-thin': 'off' },
  },
  {
    files: ['src/dev/box.tsx'],
    rules: { 'contract/no-raw-native': 'off', 'contract/imports-allowlist': 'off' },
  },
];

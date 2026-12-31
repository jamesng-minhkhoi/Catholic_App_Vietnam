const { RuleTester } = require('eslint');
const parser = require('@typescript-eslint/parser');

const createTester = () =>
  new RuleTester({
    languageOptions: {
      parser,
      ecmaVersion: 2022,
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
  });

module.exports = { createTester };

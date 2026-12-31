const { createTester } = require('../test-utils');
const rule = require('../rules/no-create-element');

createTester().run('no-create-element', rule, {
  valid: [
    {
      code: 'export const Card = () => <View />;',
      filename: 'src/components/row.tsx',
    },
    {
      code: 'export const Card = () => createSomething();',
      filename: 'src/screens/today.tsx',
    },
    {
      code: 'import { createElement } from "react"; export const A = () => createElement("View");',
      filename: 'src/primitives/button.tsx',
    },
  ],
  invalid: [
    {
      code: 'import { createElement } from "react"; export const Card = () => createElement("View", null);',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'import { cloneElement } from "react"; export const Card = ({ child }) => cloneElement(child, {});',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'import * as React from "react"; export const Card = () => React.createElement("View");',
      filename: 'src/screens/today.tsx',
      errors: 1,
    },
    {
      code: 'import * as React from "react"; export const Card = ({ child }) => React.cloneElement(child, {});',
      filename: 'src/app/index.tsx',
      errors: 1,
    },
    {
      code: 'import React from "react"; export default function Route() { return React.createElement("View"); }',
      filename: 'src/app/index.tsx',
      errors: 1,
    },
    {
      code: 'import { createElement as h } from "react"; export const Card = () => h("View");',
      filename: 'src/components/row.tsx',
      errors: 1,
    },
    {
      code: 'import React from "react"; const { cloneElement: copy } = React; export const Card = ({ child }) => copy(child, {});',
      filename: 'src/screens/today.tsx',
      errors: 1,
    },
  ],
});

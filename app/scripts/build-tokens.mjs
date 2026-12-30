// Turns ../design/tokens.json into src/theme/tokens.generated.ts. `--check` fails when the file is out of date.
import { readFileSync, writeFileSync } from 'node:fs';

const from = new URL('../../design/tokens.json', import.meta.url);
const to = new URL('../src/theme/tokens.generated.ts', import.meta.url);
const { $status: _status, drawnOnCanvas: _drawn, build, ...rest } = JSON.parse(readFileSync(from, 'utf8'));
const { space, gradient, shadow, motion, ...parts } = build;

const strip = (value) =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value).filter(([key]) => !key.startsWith('$')).map(([key, inner]) => [key, strip(inner)]))
    : value;

const pair = (value) => (typeof value === 'object' ? value : { light: value, dark: value });
const tokens = strip({
  ...rest,
  color: Object.fromEntries(Object.entries(rest.color).map(([name, value]) => [name, pair(value)])),
  space: Object.fromEntries(space.map((n) => [`s${n}`, n])),
  gradient,
  shadow,
  motion,
  ...parts,
});

for (const [name, value] of Object.entries(tokens.color)) {
  if (typeof value.light !== 'string') throw new Error(`Colour ${name} has no light value`);
}

const text = `// Made by scripts/build-tokens.mjs from design/tokens.json. Do not edit.
export const tokens = ${JSON.stringify(tokens, null, 2)} as const;
`;

if (process.argv.includes('--check')) {
  let now = '';
  try {
    now = readFileSync(to, 'utf8');
  } catch {
    // Missing file counts as out of date.
  }
  if (now !== text) {
    console.error('Tokens are out of date. Run: npm run tokens');
    process.exit(1);
  }
} else {
  writeFileSync(to, text);
}

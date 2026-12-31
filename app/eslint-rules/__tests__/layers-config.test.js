const config = require('../../.dependency-cruiser.cjs');

const pathMatches = (pattern, file) => {
  if (!pattern) return true;
  const list = Array.isArray(pattern) ? pattern : [pattern];
  return list.some((item) => new RegExp(item).test(file));
};

const satisfies = (restriction, file) => {
  if (restriction.path && !pathMatches(restriction.path, file)) return false;
  if (restriction.pathNot && pathMatches(restriction.pathNot, file)) return false;
  return true;
};

const ruleMatches = (rule, from, to) => {
  if (rule.from.orphan || rule.to.circular) return false;
  return satisfies(rule.from, from) && satisfies(rule.to, to);
};

const BAD_IMPORTS = [
  ['src/app/home.tsx', 'src/components/row.tsx'],
  ['src/app/home.tsx', 'src/primitives/parts/fold-motion.ts'],
  ['src/screens/home/index.tsx', 'src/primitives/app-text.tsx'],
  ['src/components/row.tsx', 'src/data/hooks/use-today.ts'],
  ['src/primitives/button.tsx', 'src/components/row.tsx'],
  ['src/theme/use-theme.ts', 'src/components/row.tsx'],
  ['src/data/repo.ts', 'src/components/row.tsx'],
  ['src/logic/dates.ts', 'src/data/repo.ts'],
  ['src/services/haptics.ts', 'src/theme/use-theme.ts'],
  ['src/i18n/vi.ts', 'src/services/haptics.ts'],
  ['src/screens/home/index.tsx', 'src/data/sample/churches.ts'],
  ['src/app/home.tsx', 'src/theme/use-theme.ts'],
  ['src/app/home.tsx', 'src/data/provider.ts'],
  ['src/app/home.tsx', 'src/i18n/use-words.ts'],
  ['src/app/_layout.tsx', 'src/theme/motion.ts'],
  ['src/app/_layout.tsx', 'src/data/repo.ts'],
  ['src/app/_layout.tsx', 'src/i18n/vi.ts'],
];

const ALLOWED_LAYOUT_IMPORTS = [
  ['src/app/_layout.tsx', 'src/theme/use-theme.ts'],
  ['src/app/_layout.tsx', 'src/data/provider.ts'],
  ['src/app/_layout.tsx', 'src/i18n/use-words.ts'],
  ['src/app/(tabs)/_layout.tsx', 'src/theme/use-theme.ts'],
  ['src/app/(tabs)/_layout.tsx', 'src/data/provider.ts'],
  ['src/app/(tabs)/_layout.tsx', 'src/i18n/use-words.ts'],
];

test('every layer rejects a bad import', () => {
  for (const [from, to] of BAD_IMPORTS) {
    const hit = config.forbidden.some(
      (rule) => rule.name !== 'no-circular' && rule.name !== 'no-orphans' && ruleMatches(rule, from, to),
    );
    expect({ from, to, hit }).toEqual({ from, to, hit: true });
  }
});

test('layout may import only the approved theme, data and i18n modules', () => {
  for (const [from, to] of ALLOWED_LAYOUT_IMPORTS) {
    const hit = config.forbidden.some(
      (rule) => rule.name !== 'no-circular' && rule.name !== 'no-orphans' && ruleMatches(rule, from, to),
    );
    expect({ from, to, hit }).toEqual({ from, to, hit: false });
  }
});

test('screens may import the approved primitives themselves', () => {
  const hit = config.forbidden.some(
    (rule) =>
      rule.name !== 'no-circular' &&
      rule.name !== 'no-orphans' &&
      ruleMatches(rule, 'src/screens/home/index.tsx', 'src/primitives/button.tsx'),
  );
  expect(hit).toBe(false);
});

test('layer config includes cycles, orphans and a layout exception', () => {
  const names = config.forbidden.map((rule) => rule.name);
  expect(names).toEqual(expect.arrayContaining(['no-circular', 'no-orphans']));
  const layoutRule = config.forbidden.find((rule) => rule.name === 'app-route-no-primitives');
  expect(ruleMatches(layoutRule, 'src/app/_layout.tsx', 'src/primitives/tab-bar.tsx')).toBe(false);
  expect(ruleMatches(layoutRule, 'src/app/home.tsx', 'src/primitives/tab-bar.tsx')).toBe(true);
});

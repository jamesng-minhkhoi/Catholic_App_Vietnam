const LAYERS = {
  app: '^src/app/',
  screens: '^src/screens/',
  components: '^src/components/',
  primitives: '^src/primitives/',
  theme: '^src/theme/',
  data: '^src/data/',
  logic: '^src/logic/',
  services: '^src/services/',
  i18n: '^src/i18n/',
};

const NON_LAYOUT_ROUTE = '^src/app/(?!.*_layout\\.)';
const LAYOUT = '^src/app/(?=.*_layout\\.)';
const LAYOUT_ALLOWED = {
  theme: '^src/theme/use-theme\\.[cm]?[jt]sx?$',
  data: '^src/data/provider\\.[cm]?[jt]sx?$',
  i18n: '^src/i18n/use-words\\.[cm]?[jt]sx?$',
};

const forbidden = [
  {
    name: 'app-layer',
    comment: 'Routes import screens only; shared layers are never for routes.',
    severity: 'error',
    from: { path: LAYERS.app },
    to: {
      path: [LAYERS.components, LAYERS.logic, LAYERS.services],
    },
  },
  {
    name: 'app-route-layer',
    comment: 'Non-layout route files may not import theme, data or i18n.',
    severity: 'error',
    from: { path: NON_LAYOUT_ROUTE },
    to: {
      path: [LAYERS.theme, LAYERS.data, LAYERS.i18n],
    },
  },
  {
    name: 'app-layout-theme',
    comment: 'Only _layout may import src/theme/use-theme from the theme layer.',
    severity: 'error',
    from: { path: LAYOUT },
    to: { path: LAYERS.theme, pathNot: LAYOUT_ALLOWED.theme },
  },
  {
    name: 'app-layout-data',
    comment: 'Only _layout may import src/data/provider from the data layer.',
    severity: 'error',
    from: { path: LAYOUT },
    to: { path: LAYERS.data, pathNot: LAYOUT_ALLOWED.data },
  },
  {
    name: 'app-layout-i18n',
    comment: 'Only _layout may import src/i18n/use-words from the i18n layer.',
    severity: 'error',
    from: { path: LAYOUT },
    to: { path: LAYERS.i18n, pathNot: LAYOUT_ALLOWED.i18n },
  },
  {
    name: 'app-route-no-primitives',
    comment: 'Only _layout files in src/app may import primitives.',
    severity: 'error',
    from: { path: NON_LAYOUT_ROUTE },
    to: { path: LAYERS.primitives },
  },
  {
    name: 'screens-layer',
    comment: 'Screens put components, listed primitives, data hooks and i18n together only.',
    severity: 'error',
    from: { path: LAYERS.screens },
    to: {
      path: [LAYERS.app, '^src/primitives/parts/', LAYERS.theme, LAYERS.logic, LAYERS.services],
    },
  },
  {
    name: 'screens-data-hooks-only',
    comment: 'Screens use data hooks only, never repositories or providers directly.',
    severity: 'error',
    from: { path: LAYERS.screens },
    to: { path: '^src/data/(?!hooks(?:/|$))' },
  },
  {
    name: 'components-layer',
    comment: 'Components import primitives, theme and i18n types only.',
    severity: 'error',
    from: { path: LAYERS.components },
    to: {
      path: [LAYERS.app, LAYERS.screens, LAYERS.data, LAYERS.logic, LAYERS.services],
    },
  },
  {
    name: 'components-i18n-types-only',
    comment: 'Components receive words as props and may only import i18n types.',
    severity: 'error',
    from: { path: LAYERS.components },
    to: { path: LAYERS.i18n, dependencyTypesNot: ['type-only'] },
  },
  {
    name: 'primitives-layer',
    comment: 'Primitives import theme and services only.',
    severity: 'error',
    from: { path: LAYERS.primitives },
    to: {
      path: [LAYERS.app, LAYERS.screens, LAYERS.components, LAYERS.data, LAYERS.logic, LAYERS.i18n],
    },
  },
  {
    name: 'theme-layer',
    comment: 'Theme imports nothing above or below it.',
    severity: 'error',
    from: { path: LAYERS.theme },
    to: {
      path: [
        LAYERS.app,
        LAYERS.screens,
        LAYERS.components,
        LAYERS.primitives,
        LAYERS.data,
        LAYERS.logic,
        LAYERS.services,
        LAYERS.i18n,
      ],
    },
  },
  {
    name: 'data-layer',
    comment: 'Data imports logic and services only.',
    severity: 'error',
    from: { path: LAYERS.data },
    to: {
      path: [
        LAYERS.app,
        LAYERS.screens,
        LAYERS.components,
        LAYERS.primitives,
        LAYERS.theme,
        LAYERS.i18n,
      ],
    },
  },
  {
    name: 'logic-layer',
    comment: 'Logic is pure functions and imports no other src layer.',
    severity: 'error',
    from: { path: LAYERS.logic },
    to: {
      path: [
        LAYERS.app,
        LAYERS.screens,
        LAYERS.components,
        LAYERS.primitives,
        LAYERS.theme,
        LAYERS.data,
        LAYERS.services,
        LAYERS.i18n,
      ],
    },
  },
  {
    name: 'services-layer',
    comment: 'Services never import theme or layers above them.',
    severity: 'error',
    from: { path: LAYERS.services },
    to: {
      path: [
        LAYERS.app,
        LAYERS.screens,
        LAYERS.components,
        LAYERS.primitives,
        LAYERS.theme,
        LAYERS.data,
        LAYERS.i18n,
      ],
    },
  },
  {
    name: 'i18n-layer',
    comment: 'i18n files stay inside i18n and expo-localization.',
    severity: 'error',
    from: { path: LAYERS.i18n },
    to: {
      path: [
        LAYERS.app,
        LAYERS.screens,
        LAYERS.components,
        LAYERS.primitives,
        LAYERS.theme,
        LAYERS.data,
        LAYERS.logic,
        LAYERS.services,
      ],
    },
  },
  {
    name: 'sample-data-only-from-data',
    comment: 'Sample data is read only inside src/data.',
    severity: 'error',
    from: { pathNot: LAYERS.data },
    to: { path: '^src/data/sample/' },
  },
  {
    name: 'dev-only-from-parts-route',
    comment: 'The development parts page never reaches the real app.',
    severity: 'error',
    from: { pathNot: '^src/(dev/|app/dev-parts\\.tsx$)' },
    to: { path: '^src/dev/' },
  },
  {
    name: 'no-circular',
    comment: 'Cycles between modules are not allowed.',
    severity: 'error',
    from: {},
    to: { circular: true },
  },
  {
    name: 'no-orphans',
    comment: 'Every module is used, except routes, tests and config.',
    severity: 'error',
    from: {
      orphan: true,
      pathNot: [
        '^src/app/',
        '(^|/)__tests__/',
        '\\.(test|spec)\\.[cm]?[jt]sx?$',
        '(^|/)[^/]*\\.config\\.[cm]?[jt]s$',
        '(^|/)tsconfig\\.json$',
      ],
    },
    to: {},
  },
];

module.exports = {
  forbidden,
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: 'node_modules' },
    tsPreCompilationDeps: 'specify',
    tsConfig: { fileName: 'tsconfig.json' },
  },
};

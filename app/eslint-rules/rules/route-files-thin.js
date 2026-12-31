const { norm, isRouteLayout } = require('../lib/paths');

const MAX_LINES = 20;
const ALLOWED_SOURCES = [/^expo-router$/, /^@\/screens(?:\/|$)/, /^(?:\.\.\/)+screens(?:\/|$)/];

const isRouteFile = (filename) => {
  const path = norm(filename);
  return /(?:^|\/)src\/app\/.+/.test(path) && !isRouteLayout(path);
};

const isAllowedSource = (source) => ALLOWED_SOURCES.some((pattern) => pattern.test(source));

module.exports = {
  meta: {
    type: 'problem',
    docs: { description: 'Route files stay thin and only open screens' },
    schema: [],
  },
  create(context) {
    const filename = context.filename || context.getFilename();
    if (!isRouteFile(filename)) return {};

    return {
      Program(node) {
        if (node.loc.end.line > MAX_LINES) {
          context.report({ node, message: `Route files must be ${MAX_LINES} lines or fewer.` });
        }
        for (const statement of node.body) {
          if (!statement.source || typeof statement.source.value !== 'string') continue;
          const source = statement.source.value;
          if (!isAllowedSource(source)) {
            context.report({
              node: statement,
              message: 'Route files may only import from screens and expo-router.',
            });
          }
        }
      },
    };
  },
};

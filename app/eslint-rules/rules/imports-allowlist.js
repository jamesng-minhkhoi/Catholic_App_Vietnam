const { srcFolder, isRouteLayout } = require('../lib/paths');
const { unwrap, stringValue } = require('../lib/ast');
const { allowedSource, hasValueExport, isAllowedImportSource, valueSpecifiers } = require('../lib/import-policy');

const FOLDERS = new Set(['components', 'screens', 'app']);

const sourceText = (sourceNode) => (sourceNode ? stringValue(sourceNode) : null);

const report = (state, node, source) => {
  state.context.report({
    node,
    message: `"${source}" is not an allowed import in src/${state.folder}.`,
  });
};

const checkImport = (state, node) => {
  const source = sourceText(node.source);
  if (!source || !valueSpecifiers(node).length) return;
  if (!isAllowedImportSource(state.folder, source, state.isLayout, node)) report(state, node, source);
};

const checkExportNamed = (state, node) => {
  const source = sourceText(node.source);
  if (!source || !hasValueExport(node)) return;
  if (!isAllowedImportSource(state.folder, source, state.isLayout, node)) report(state, node, source);
};

const checkExportAll = (state, node) => {
  const source = sourceText(node.source);
  if (!source || !hasValueExport(node)) return;
  if (!allowedSource(state.folder, source, state.isLayout)) report(state, node, source);
};

const checkModule = (state, node, source) => {
  if (!source || allowedSource(state.folder, source, state.isLayout)) return;
  report(state, node, source);
};

const checkRequire = (state, node) => {
  const callee = unwrap(node.callee);
  if (!callee || callee.type !== 'Identifier' || callee.name !== 'require') return;
  const argument = node.arguments && node.arguments[0];
  checkModule(state, node, sourceText(argument));
};

const checkDynamicImport = (state, node) => {
  checkModule(state, node, sourceText(node.source));
};

const checkImportEquals = (state, node) => {
  const reference = node.moduleReference;
  if (!reference || reference.type !== 'TSExternalModuleReference') return;
  checkModule(state, node, sourceText(reference.expression));
};

module.exports = {
  meta: {
    type: 'problem',
    docs: { description: 'Allowlist imports for components, screens and app routes' },
    schema: [],
  },
  create(context) {
    const filename = context.filename || context.getFilename();
    const folder = srcFolder(filename);
    if (!FOLDERS.has(folder)) return {};
    const state = { context, folder, isLayout: folder === 'app' && isRouteLayout(filename) };
    return {
      ImportDeclaration: (node) => checkImport(state, node),
      ExportNamedDeclaration: (node) => checkExportNamed(state, node),
      ExportAllDeclaration: (node) => checkExportAll(state, node),
      CallExpression: (node) => checkRequire(state, node),
      ImportExpression: (node) => checkDynamicImport(state, node),
      TSImportEqualsDeclaration: (node) => checkImportEquals(state, node),
    };
  },
};

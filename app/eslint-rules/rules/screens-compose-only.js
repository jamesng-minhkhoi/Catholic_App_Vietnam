const { norm, withoutExt } = require('../lib/paths');
const { unwrap } = require('../lib/ast');
const { isCapitalName, valueKind, collectComponents, collectExportedNames } = require('../lib/declarations');
const { functionReturns } = require('../lib/returns');

const MESSAGE =
  'Screens may only declare their own exported screen components; move local components to src/components.';
const CLASS_MESSAGE = 'Class components are not allowed in screens.';
const EXTRA_MESSAGE = 'Screens may export one component per file.';

const isScreenFile = (filename) => /(?:^|\/)src\/screens\//.test(norm(filename));

const functionNodeOf = (node) => {
  const value = unwrap(node);
  if (!value) return null;
  if (value.type === 'ArrowFunctionExpression' || value.type === 'FunctionExpression') return value;
  return null;
};

const componentFunction = (component) => {
  if (component.node.type === 'FunctionDeclaration') return component.node;
  if (component.node.type === 'FunctionExpression') return component.node;
  if (component.node.type !== 'VariableDeclarator') return null;
  return functionNodeOf(component.node.init);
};

const isScreenComponent = (component) => {
  if (component.kind !== 'function') return true;
  const fnNode = componentFunction(component);
  if (!fnNode) return true;
  const found = functionReturns(fnNode);
  return found.jsx || found.nil;
};

const checkDeclaration = (context, name, fnNode, exportedNames) => {
  if (!name || exportedNames.has(name)) return;
  const found = functionReturns(fnNode);
  const isCapital = /^[A-Z]/.test(name);
  const isHook = /^use[A-Z]/.test(name);
  if (isCapital && (found.jsx || found.nil)) {
    context.report({ node: fnNode, message: MESSAGE });
    return;
  }
  if (!isCapital && !isHook && found.jsx) {
    context.report({ node: fnNode, message: MESSAGE });
  }
};

const pascalCase = (base) =>
  base
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');

const expectedNames = (filename) => {
  const name = pascalCase(withoutExt(filename).toLowerCase());
  return new Set([name, `${name}Screen`]);
};

const checkExported = (context, filename, components) => {
  if (!components.length) return;
  const classEntry = components.find((component) => component.kind === 'class');
  if (classEntry) {
    context.report({ node: classEntry.node, message: CLASS_MESSAGE });
    return;
  }
  if (components.length > 1) {
    context.report({ node: components[1].node, message: EXTRA_MESSAGE });
    return;
  }
  const entry = components[0];
  if (withoutExt(filename).toLowerCase() === 'index') return;
  const names = expectedNames(filename);
  if (!entry.name || !names.has(entry.name)) {
    context.report({
      node: entry.node,
      message: `Exported screen must match the file name: ${Array.from(names).join(' or ')}.`,
    });
  }
};

module.exports = {
  meta: {
    type: 'problem',
    docs: { description: 'Screens declare only their own exported screen component' },
    schema: [],
  },
  create(context) {
    const filename = context.filename || context.getFilename();
    if (!isScreenFile(filename)) return {};

    let exportedNames = new Set();
    let handledNodes = new Set();

    const reportEntry = (component) => {
      if (component.kind === 'class') context.report({ node: component.node, message: CLASS_MESSAGE });
      else context.report({ node: component.node, message: MESSAGE });
    };

    const setupProgram = (node) => {
      exportedNames = collectExportedNames(node);
      const components = collectComponents(node);
      handledNodes = new Set(components.map((component) => component.node));
      const entries = components.filter(isScreenComponent);
      for (const component of entries) {
        if (!component.exported) reportEntry(component);
      }
      checkExported(
        context,
        filename,
        entries.filter((component) => component.exported),
      );
    };

    const checkVariable = (node) => {
      if (handledNodes.has(node)) return;
      if (!node.id || node.id.type !== 'Identifier') return;
      const kind = valueKind(node.init);
      if (!kind) return;
      if (kind !== 'function') {
        if (isCapitalName(node.id.name)) reportEntry({ node, kind });
        return;
      }
      const fnNode = functionNodeOf(node.init);
      if (fnNode) checkDeclaration(context, node.id.name, fnNode, exportedNames);
    };

    return {
      Program: setupProgram,
      FunctionDeclaration(node) {
        if (handledNodes.has(node) || !node.id) return;
        checkDeclaration(context, node.id.name, node, exportedNames);
      },
      VariableDeclarator: checkVariable,
      ClassDeclaration(node) {
        if (handledNodes.has(node) || !node.id) return;
        if (isCapitalName(node.id.name)) context.report({ node, message: CLASS_MESSAGE });
      },
    };
  },
};

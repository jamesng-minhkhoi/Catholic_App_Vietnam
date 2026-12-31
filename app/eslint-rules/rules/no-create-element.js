const { isInFolders } = require('../lib/paths');
const { unwrap } = require('../lib/ast');

const BANNED = new Set(['createElement', 'cloneElement']);

const memberName = (node) => {
  if (!node || node.type !== 'MemberExpression' || !node.property) return null;
  if (node.computed) {
    if (node.property.type === 'Literal' && typeof node.property.value === 'string') return node.property.value;
    return null;
  }
  return node.property.type === 'Identifier' ? node.property.name : null;
};

const importedName = (specifier) => {
  if (!specifier || !specifier.imported) return null;
  if (specifier.imported.type === 'Identifier') return specifier.imported.name;
  return specifier.imported.type === 'Literal' ? specifier.imported.value : null;
};

const recordAliases = (node, aliases) => {
  if (!node.source || node.source.value !== 'react') return;
  for (const specifier of node.specifiers || []) {
    if (specifier.type !== 'ImportSpecifier') continue;
    if (BANNED.has(importedName(specifier))) aliases.add(specifier.local.name);
  }
};

const recordDestructured = (node, aliases) => {
  if (!node.id || node.id.type !== 'ObjectPattern') return;
  for (const property of node.id.properties) {
    if (!property || property.type !== 'Property' || property.computed) continue;
    if (property.key.type !== 'Identifier' || property.value.type !== 'Identifier') continue;
    if (BANNED.has(property.key.name)) aliases.add(property.value.name);
  }
};

const calleeName = (callee) => {
  const value = unwrap(callee);
  if (!value) return null;
  if (value.type === 'Identifier') return value.name;
  return memberName(value);
};

module.exports = {
  meta: {
    type: 'problem',
    docs: { description: 'Ban createElement and cloneElement in components, screens and routes' },
    schema: [],
  },
  create(context) {
    const filename = context.filename || context.getFilename();
    if (!isInFolders(filename, ['components', 'screens', 'app'])) return {};
    const aliases = new Set();

    const checkCall = (node) => {
      const name = calleeName(node.callee);
      if (!name || (!BANNED.has(name) && !aliases.has(name))) return;
      context.report({
        node,
        message: `"${name}" is not allowed here. Render JSX with shared parts instead.`,
      });
    };

    return {
      ImportDeclaration(node) {
        recordAliases(node, aliases);
      },
      VariableDeclarator(node) {
        recordDestructured(node, aliases);
      },
      CallExpression: checkCall,
    };
  },
};

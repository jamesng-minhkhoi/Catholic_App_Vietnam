const { srcFolder } = require('../lib/paths');

const FOLDERS = new Set(['components', 'screens', 'app']);

const isConst = (type) =>
  type.type === 'TSTypeReference' && type.typeName.type === 'Identifier' && type.typeName.name === 'const';

module.exports = {
  meta: {
    type: 'problem',
    docs: { description: 'Ban type casts, which can smuggle in values that are not tokens' },
    schema: [],
  },
  create(context) {
    const filename = context.filename || context.getFilename();
    if (!FOLDERS.has(srcFolder(filename)) || /(?:^|\/)__tests__\//.test(filename)) return {};
    const check = (node) => {
      if (isConst(node.typeAnnotation)) return;
      context.report({ node, message: 'Type casts are not allowed here. Use a value that already has the right type.' });
    };
    return { TSAsExpression: check, TSTypeAssertion: check, TSNonNullExpression: (node) => {
      context.report({ node, message: 'Non-null "!" is not allowed here. Handle the missing value.' });
    } };
  },
};

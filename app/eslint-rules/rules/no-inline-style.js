const { unwrap } = require('../lib/ast');
const { isInFolders } = require('../lib/paths');

const isStyleObject = (node) => {
  const value = unwrap(node);
  if (!value) return false;
  if (value.type === 'ObjectExpression') return true;
  if (value.type === 'ArrayExpression') {
    return value.elements.some((element) => element && isStyleObject(element));
  }
  return false;
};

module.exports = {
  meta: {
    type: 'problem',
    docs: { description: 'Ban inline style objects in screens and app routes' },
    schema: [],
  },
  create(context) {
    const filename = context.filename || context.getFilename();
    if (!isInFolders(filename, ['screens', 'app'])) return {};

    return {
      JSXAttribute(node) {
        if (!node.name || node.name.name !== 'style') return;
        if (!node.value || node.value.type !== 'JSXExpressionContainer') return;
        if (!isStyleObject(node.value.expression)) return;
        context.report({
          node,
          message: 'Inline style objects are not allowed here. Use a shared part.',
        });
      },
    };
  },
};

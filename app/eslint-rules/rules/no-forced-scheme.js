const isAppearance = (node) => {
  if (!node) return false;
  if (node.type === 'Identifier') return node.name === 'Appearance';
  if (node.type === 'MemberExpression') {
    const name = node.computed ? node.property.value : node.property.name;
    return name === 'Appearance';
  }
  if (node.type === 'ChainExpression') return isAppearance(node.expression);
  return false;
};

const propertyName = (node) => {
  if (!node.property) return null;
  if (node.computed) return node.property.type === 'Literal' ? node.property.value : null;
  return node.property.name;
};

module.exports = {
  meta: {
    type: 'problem',
    docs: { description: 'Ban forced colour scheme calls' },
    schema: [],
  },
  create(context) {
    return {
      MemberExpression(node) {
        if (propertyName(node) !== 'setColorScheme') return;
        if (!isAppearance(node.object)) return;
        context.report({
          node,
          message: 'Appearance.setColorScheme is not allowed. Follow the phone setting.',
        });
      },
    };
  },
};

const UNWRAP_TYPES = new Set([
  'TSAsExpression',
  'TSSatisfiesExpression',
  'TSNonNullExpression',
  'ChainExpression',
  'ParenthesizedExpression',
]);

const unwrap = (node) => {
  let current = node;
  while (current && UNWRAP_TYPES.has(current.type)) current = current.expression;
  return current;
};

const keyName = (node) => {
  if (!node) return null;
  if (node.type === 'Identifier' || node.type === 'PrivateIdentifier') return node.name;
  if (node.type === 'Literal' && typeof node.value === 'string') return node.value;
  return null;
};

const propertyKey = (node) => {
  if (!node || node.computed) return null;
  if (node.type === 'Property' || node.type === 'PropertyDefinition') return keyName(node.key);
  return null;
};

const hasLetters = (value) => typeof value === 'string' && /\p{L}/u.test(value);

const stringValue = (node) => {
  const value = unwrap(node);
  if (!value) return null;
  if (value.type === 'Literal' && typeof value.value === 'string') return value.value;
  if (value.type === 'TemplateLiteral' && value.expressions.length === 0) {
    return value.quasis[0] ? value.quasis[0].value.cooked : null;
  }
  return null;
};

module.exports = { unwrap, keyName, propertyKey, hasLetters, stringValue };

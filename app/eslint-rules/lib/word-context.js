const {
  WORD_PROPS,
  VALUE_WRAPPERS,
  SVG_PATH,
  attrName,
  propertyKeyName,
  isPropertyKey,
  isImportSource,
  isTypeLiteral,
  isDirective,
} = require('./words');

const EMPTY_POSITION = { directChild: false, wordProp: false };

const isTestIdIdentifier = (id) => id && id.type === 'Identifier' && id.name === 'testID';

const isTestIdWrapper = (parent) => parent.type === 'JSXExpressionContainer' || VALUE_WRAPPERS.has(parent.type);

const testIdOwner = (parent, current) => {
  if (parent.type === 'JSXAttribute') return { found: true, value: attrName(parent) === 'testID' };
  if (parent.type === 'Property' && parent.value === current) {
    return { found: true, value: propertyKeyName(parent) === 'testID' };
  }
  if (parent.type === 'VariableDeclarator' && parent.init === current) {
    return { found: true, value: Boolean(isTestIdIdentifier(parent.id)) };
  }
  return { found: false, value: false };
};

const isTestId = (node) => {
  let current = node;
  while (current && current.parent) {
    const parent = current.parent;
    if (isTestIdWrapper(parent)) {
      current = parent;
      continue;
    }
    const owner = testIdOwner(parent, current);
    return owner.found ? owner.value : false;
  }
  return false;
};

const attrPosition = (attribute) => ({
  directChild: false,
  wordProp: WORD_PROPS.has(attrName(attribute)),
});

const containerPosition = (container) => {
  const grandparent = container.parent;
  if (!grandparent) return EMPTY_POSITION;
  if (grandparent.type === 'JSXAttribute') return attrPosition(grandparent);
  if (grandparent.type === 'JSXElement' || grandparent.type === 'JSXFragment') {
    return { directChild: true, wordProp: false };
  }
  return EMPTY_POSITION;
};

const valuePosition = (node) => {
  let current = node;
  while (current && current.parent) {
    const parent = current.parent;
    if (parent.type === 'JSXExpressionContainer') return containerPosition(parent);
    if (parent.type === 'JSXAttribute') return attrPosition(parent);
    if (!VALUE_WRAPPERS.has(parent.type)) return EMPTY_POSITION;
    if (parent.type === 'ConditionalExpression' && parent.test === current) return EMPTY_POSITION;
    current = parent;
  }
  return EMPTY_POSITION;
};

const shouldIgnore = (node, value) => {
  if (typeof value !== 'string') return true;
  if (SVG_PATH.test(value)) return true;
  if (isImportSource(node)) return true;
  if (isTypeLiteral(node)) return true;
  if (isDirective(node)) return true;
  if (isPropertyKey(node)) return true;
  if (isTestId(node)) return true;
  return false;
};

module.exports = { valuePosition, shouldIgnore };

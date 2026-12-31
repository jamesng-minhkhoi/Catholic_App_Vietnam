const { unwrap } = require('./ast');

const SKIP_KEYS = new Set(['parent', 'loc', 'range', 'tokens', 'comments', 'leadingComments', 'trailingComments']);
const EMPTY = { jsx: false, nil: false };

const isJsxNode = (value) => Boolean(value) && (value.type === 'JSXElement' || value.type === 'JSXFragment');
const isNullLiteral = (value) => Boolean(value) && value.type === 'Literal' && value.value === null;
const merge = (left, right) => ({ jsx: left.jsx || right.jsx, nil: left.nil || right.nil });

const expressionReturns = (node) => {
  const value = unwrap(node);
  if (!value) return EMPTY;
  if (isJsxNode(value)) return { jsx: true, nil: false };
  if (isNullLiteral(value)) return { jsx: false, nil: true };
  if (value.type === 'ConditionalExpression') {
    return merge(expressionReturns(value.consequent), expressionReturns(value.alternate));
  }
  if (value.type === 'LogicalExpression') {
    return merge(expressionReturns(value.left), expressionReturns(value.right));
  }
  if (value.type === 'SequenceExpression' && value.expressions.length) {
    return expressionReturns(value.expressions[value.expressions.length - 1]);
  }
  return EMPTY;
};

const isFunction = (value) => /Function(?:Declaration|Expression)$/.test(value.type);

const isAstObject = (value) =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value) && typeof value.type === 'string';

const recordReturn = (node, result) => {
  const found = expressionReturns(node.argument);
  result.jsx = result.jsx || found.jsx;
  result.nil = result.nil || found.nil;
};

const visitChildren = (node, result) => {
  for (const key of Object.keys(node)) {
    if (!SKIP_KEYS.has(key)) visitNode(node[key], false, result);
  }
};

const visitNode = (value, isRoot, result) => {
  if (Array.isArray(value)) {
    for (const item of value) visitNode(item, false, result);
    return;
  }
  if (!isAstObject(value)) return;
  if (!isRoot && isFunction(value)) return;
  if (value.type === 'ReturnStatement') {
    recordReturn(value, result);
    return;
  }
  visitChildren(value, result);
};

const functionReturns = (fnNode) => {
  if (!fnNode) return EMPTY;
  if (fnNode.type === 'ArrowFunctionExpression' && fnNode.body && fnNode.body.type !== 'BlockStatement') {
    return expressionReturns(fnNode.body);
  }
  const result = { jsx: false, nil: false };
  visitNode(fnNode.body || fnNode, true, result);
  return result;
};

module.exports = { expressionReturns, functionReturns };

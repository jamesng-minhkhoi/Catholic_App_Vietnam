const { unwrap } = require('./ast');

const SKIP_KEYS = new Set(['parent', 'loc', 'range', 'tokens', 'comments', 'leadingComments', 'trailingComments']);
const BINARY = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '*': (a, b) => a * b,
  '/': (a, b) => a / b,
  '%': (a, b) => a % b,
  '**': (a, b) => a ** b,
};

const result = (value) => (typeof value === 'number' && Number.isFinite(value) ? value : null);

const literalNumber = (node) => (typeof node.value === 'number' ? result(node.value) : null);

const identifierNumber = (node, lookup, seen) => {
  if (!lookup || !lookup.has(node.name) || seen.has(node.name)) return null;
  const next = new Set(seen);
  next.add(node.name);
  return result(lookup.get(node.name));
};

const unaryNumber = (node, lookup, seen) => {
  if (node.operator !== '-' && node.operator !== '+') return null;
  const value = evaluate(node.argument, lookup, seen);
  if (value === null) return null;
  return result(node.operator === '-' ? -value : value);
};

const binaryNumber = (node, lookup, seen) => {
  const operation = BINARY[node.operator];
  if (!operation) return null;
  const leftValue = evaluate(node.left, lookup, seen);
  const rightValue = evaluate(node.right, lookup, seen);
  if (leftValue === null || rightValue === null) return null;
  return result(operation(leftValue, rightValue));
};

const evaluate = (node, lookup, seen = new Set()) => {
  const value = unwrap(node);
  if (!value) return null;
  if (value.type === 'Literal') return literalNumber(value);
  if (value.type === 'Identifier') return identifierNumber(value, lookup, seen);
  if (value.type === 'UnaryExpression') return unaryNumber(value, lookup, seen);
  if (value.type === 'BinaryExpression') return binaryNumber(value, lookup, seen);
  return null;
};

const isAst = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value) && typeof value.type === 'string';

const recordDeclarators = (value, out) => {
  if (Array.isArray(value)) {
    for (const item of value) recordDeclarators(item, out);
    return;
  }
  if (!isAst(value)) return;
  if (value.type === 'VariableDeclarator' && value.id && value.id.type === 'Identifier' && value.init) {
    out.push({ name: value.id.name, init: value.init });
  }
  for (const key of Object.keys(value)) {
    if (!SKIP_KEYS.has(key)) recordDeclarators(value[key], out);
  }
};

const resolvePass = (declarators, lookup) => {
  let changed = false;
  for (const item of declarators) {
    const value = evaluate(item.init, lookup);
    if (value === null || lookup.get(item.name) === value) continue;
    lookup.set(item.name, value);
    changed = true;
  }
  return changed;
};

const collectNumericConstants = (program) => {
  const declarators = [];
  recordDeclarators(program, declarators);
  const lookup = new Map();
  for (let pass = 0; pass <= declarators.length; pass += 1) {
    if (!resolvePass(declarators, lookup)) break;
  }
  return lookup;
};

module.exports = { evaluate, collectNumericConstants };

// Any prop whose name ends like words the reader sees or hears.
const WORD_PROP = /(?:label|title|placeholder|hint|detail|message|reason|text|address|meta)$/i;
const WORD_PROPS = { has: (name) => typeof name === 'string' && WORD_PROP.test(name) };
const LETTER = /\p{L}/u;
const SPACED_LETTERS = /\p{L}\s+\p{L}/u;
const SVG_PATH = /^[Mm]\s*\d/;
const VALUE_WRAPPERS = new Set([
  'ConditionalExpression',
  'LogicalExpression',
  'ParenthesizedExpression',
  'TSAsExpression',
  'TSSatisfiesExpression',
  'TSNonNullExpression',
  'ChainExpression',
]);
const KEY_PARENTS = new Set([
  'Property',
  'PropertyDefinition',
  'MethodDefinition',
  'TSPropertySignature',
  'TSMethodSignature',
  'TSEnumMember',
]);
const MEMBER_PARENTS = new Set(['MemberExpression', 'OptionalMemberExpression']);
const SOURCE_PARENTS = new Set([
  'ImportDeclaration',
  'ExportNamedDeclaration',
  'ExportAllDeclaration',
  'ImportExpression',
  'TSImportType',
  'TSExternalModuleReference',
]);

const hasLetters = (value) => LETTER.test(value);

const hasNonAsciiLetter = (value) => {
  for (const character of value) {
    if (character.codePointAt(0) > 127 && LETTER.test(character)) return true;
  }
  return false;
};

const readsAsWords = (value) => hasNonAsciiLetter(value) || SPACED_LETTERS.test(value);

const attrName = (node) => (node && node.name && node.name.type === 'JSXIdentifier' ? node.name.name : null);

const propertyKeyName = (node) => {
  if (!node) return null;
  if (node.type === 'Identifier' || node.type === 'PrivateIdentifier') return node.name;
  if (node.type === 'Literal' && typeof node.value === 'string') return node.value;
  return null;
};

const isPropertyKey = (node) => {
  const parent = node.parent;
  if (!parent) return false;
  if (KEY_PARENTS.has(parent.type) && parent.key === node) return true;
  return MEMBER_PARENTS.has(parent.type) && parent.property === node;
};

const isRequireSource = (parent, node) => {
  if (parent.type !== 'CallExpression' || parent.arguments[0] !== node) return false;
  if (!parent.callee || parent.callee.type !== 'Identifier') return false;
  return parent.callee.name === 'require';
};

const isImportSource = (node) => {
  const parent = node.parent;
  if (!parent) return false;
  if (SOURCE_PARENTS.has(parent.type)) return true;
  return isRequireSource(parent, node);
};

const isTypeLiteral = (node) => {
  const parent = node.parent;
  if (!parent) return false;
  return parent.type === 'TSLiteralType' || parent.type === 'TSEnumMember' || parent.type === 'TSImportType';
};

const isDirective = (node) => {
  const parent = node.parent;
  if (!parent || parent.type !== 'ExpressionStatement') return false;
  return typeof parent.directive === 'string' && parent.expression === node;
};

module.exports = {
  WORD_PROPS,
  VALUE_WRAPPERS,
  SVG_PATH,
  hasLetters,
  readsAsWords,
  attrName,
  propertyKeyName,
  isPropertyKey,
  isImportSource,
  isTypeLiteral,
  isDirective,
};

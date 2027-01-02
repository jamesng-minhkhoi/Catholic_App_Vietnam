const path = require('node:path');
const { unwrap, propertyKey, keyName, stringValue } = require('./ast');
const { norm } = require('./paths');

const relativeModule = (filename) => norm(filename).replace(/^.*?(?=src\/)/, '').replace(/\.[cm]?[jt]sx?$/, '');
function importedModule(source, filename) {
  if (source.startsWith('@/')) return `src/${source.slice(2)}`;
  if (source.startsWith('.')) return path.posix.normalize(path.posix.join(path.posix.dirname(relativeModule(filename)), source));
  return source;
}
function binding(sourceCode, node, name) {
  let scope = sourceCode.getScope(node);
  while (scope) {
    if (scope.set.has(name)) return scope.set.get(name).defs[0];
    scope = scope.upper;
  }
  return null;
}
function variable(sourceCode, node) {
  if (!node || node.type !== 'Identifier') return null;
  const def = binding(sourceCode, node, node.name);
  return def?.type === 'Variable' ? def.node.init : null;
}
function nameParts(name) {
  if (name.type === 'JSXIdentifier' || name.type === 'Identifier') return [name.name];
  if (name.type === 'JSXMemberExpression') return [name.object.name, name.property.name];
  if (name.type === 'MemberExpression' && !name.computed) return [name.object.name, name.property.name];
  return [];
}
function importIdentity(sourceCode, node, name, filename) {
  const [local, member] = nameParts(name);
  if (!local) return null;
  const def = binding(sourceCode, node, local);
  if (def?.type !== 'ImportBinding') return null;
  const module = importedModule(def.parent.source.value, filename);
  if (def.node.type === 'ImportSpecifier' && !member) return `${module}#${keyName(def.node.imported)}`;
  if (member) return `${module}#${member}`;
  return `${module}#default`;
}
function jsxIdentity(sourceCode, node, filename) {
  const opening = node.type === 'JSXElement' ? node.openingElement : node;
  return importIdentity(sourceCode, opening, opening.name, filename);
}
function attr(opening, name) {
  const attribute = opening.attributes.find(item => item.type === 'JSXAttribute' && item.name.name === name);
  if (!attribute) return null;
  if (!attribute.value) return { type: 'Literal', value: true };
  return attribute.value.type === 'JSXExpressionContainer' ? unwrap(attribute.value.expression) : attribute.value;
}
function property(node, name) {
  return node?.type === 'ObjectExpression' ? node.properties.find(item => propertyKey(item) === name)?.value : null;
}
function resolveMember(node, sourceCode) {
  const object = unwrap(variable(sourceCode, node.object));
  const styleObject = object?.type === 'CallExpression' ? object.arguments[0] : object;
  return property(styleObject, keyName(node.property));
}
function follow(raw, sourceCode, seen) {
  const node = unwrap(raw);
  if (!node || seen.has(node)) return null;
  seen.add(node);
  if (node.type === 'Identifier') return variable(sourceCode, node) || node;
  if (node.type === 'MemberExpression') return resolveMember(node, sourceCode) || node;
  return node;
}
function marker(node) {
  return node?.type === 'MemberExpression' && ['absoluteFill','absoluteFillObject'].includes(keyName(node.property));
}
function isTransparent(raw) {
  const node = unwrap(raw);
  if (!node) return true;
  if (node.type === 'Literal') return node.value == null || node.value === false || node.value === 'transparent';
  return ['transparent','undefined'].includes(node.name) || (node.type === 'MemberExpression' && keyName(node.property) === 'transparent');
}
function mayFloat(raw, sourceCode, seen = new Set()) {
  const node = follow(raw,sourceCode,seen);
  if (!node) return false;
  if (node.type === 'ConditionalExpression') return [node.consequent,node.alternate].some(item => mayFloat(item,sourceCode,seen));
  if (node.type === 'LogicalExpression') return [node.left,node.right].some(item => mayFloat(item,sourceCode,seen));
  if (node !== unwrap(raw)) return mayFloat(node,sourceCode,seen);
  return ['absolute','fixed'].includes(stringValue(node));
}
function objectFacts(node, sourceCode, seen) {
  const positioned = mayFloat(property(node,'position'),sourceCode);
  const backed = ['backgroundColor','background','boxShadow','elevation'].some(key => !isTransparent(property(node,key)));
  const nested = node.properties.filter(item => item.type === 'SpreadElement').flatMap(item => styleFacts(item.argument,sourceCode,seen));
  return [{ positioned, backed }, ...nested];
}
function styleFacts(raw, sourceCode, seen = new Set()) {
  const node = follow(raw, sourceCode, seen);
  if (!node) return [];
  if (marker(node)) return [{ positioned:true, backed:false }];
  if (node !== unwrap(raw)) return styleFacts(node,sourceCode,seen);
  if (node.type === 'ObjectExpression') return objectFacts(node,sourceCode,seen);
  if (node.type === 'ArrayExpression') return node.elements.flatMap(item => styleFacts(item,sourceCode,seen));
  if (node.type === 'ConditionalExpression') return [node.consequent,node.alternate].flatMap(item => styleFacts(item,sourceCode,seen));
  if (node.type === 'LogicalExpression') return [node.left,node.right].flatMap(item => styleFacts(item,sourceCode,seen));
  return [];
}
const FUNCTIONS = new Set(['FunctionDeclaration','FunctionExpression','ArrowFunctionExpression']);
function walk(node, sourceCode, visit, skipFunctions = false) {
  if (!node?.type) return;
  if (visit(node) === false || (skipFunctions && FUNCTIONS.has(node.type))) return;
  for (const key of sourceCode.visitorKeys[node.type] || []) {
    const children = node[key];
    if (Array.isArray(children)) children.forEach(child => walk(child,sourceCode,visit,skipFunctions));
    else walk(children,sourceCode,visit,skipFunctions);
  }
}
function functionReturns(fn, sourceCode) {
  const body = fn?.body;
  if (!body) return [];
  if (body.type !== 'BlockStatement') return [{ argument: body, node: body }];
  const returns = [];
  walk(body,sourceCode,node => { if (node.type === 'ReturnStatement') returns.push({ argument:node.argument,node }); },true);
  return returns;
}
function localFunction(sourceCode, call) {
  if (call.callee.type !== 'Identifier') return null;
  const def = binding(sourceCode,call,call.callee.name);
  if (def?.type === 'FunctionName') return def.node;
  if (def?.type === 'Variable' && FUNCTIONS.has(def.node.init?.type)) return def.node.init;
  return null;
}
module.exports = { relativeModule, importedModule, binding, variable, importIdentity, jsxIdentity, attr, property, isTransparent, styleFacts, walk, functionReturns, localFunction };

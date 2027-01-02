const { unwrap, keyName } = require('./ast');
const { GLASS, GLASS_EXPORTS, TRANSPARENT_WRAPPERS, DECORATIVE } = require('./floating-registry');
const { attr, jsxIdentity, variable, styleFacts, isTransparent, functionReturns, localFunction, walk, importIdentity } = require('./floating-ast');

function isAbsent(node) {
  return !node || (node.type === 'Literal' && (node.value == null || node.value === false)) || (node.type === 'Identifier' && node.name === 'undefined');
}
function hasBacking(opening, state) {
  const explicit = ['background','backgroundColor','gradient','shadow'].some(key => !isTransparent(attr(opening,key)));
  return explicit || styleFacts(attr(opening,'style'),state.sourceCode).some(fact => fact.backed);
}
function jsxChildren(node) {
  return node.children.flatMap(child => {
    if (child.type === 'JSXText') return child.value.trim() ? [child] : [];
    if (child.type === 'JSXExpressionContainer') return child.expression.type === 'JSXEmptyExpression' ? [] : [child.expression];
    return [child];
  });
}
function proveChildren(node,state,seen) {
  const children = jsxChildren(node);
  return children.length > 0 && children.every(child => prove(child,state,new Set(seen)));
}
function proveJSX(node,state,seen) {
  const identity = jsxIdentity(state.sourceCode,node,state.filename);
  if (identity === GLASS || state.allowed.has(identity)) return true;
  if (!TRANSPARENT_WRAPPERS.has(identity) || hasBacking(node.openingElement,state)) return false;
  return proveChildren(node,state,seen);
}
// GuidePanel's exact embedded path is hosted by the existing short glass text-settings sheet.
// The exception applies to only this direct return and never certifies a second solid branch.
function embeddedTest(returnNode) {
  const test = returnNode.parent?.type === 'IfStatement' ? returnNode.parent.test : null;
  return test?.type === 'MemberExpression' && test.object.name === 'props' && keyName(test.property) === 'embedded';
}
function approvedEmbedded(returns,fn,state) {
  if (state.module !== 'src/primitives/guide-panel' || fn.id?.name !== 'withSurface') return false;
  return embeddedTest(returns.node) && returns.argument?.type === 'Identifier' && returns.argument.name === 'content';
}
function proveCall(node,state,seen) {
  const fn = localFunction(state.sourceCode,node);
  if (!fn || seen.has(fn)) return false;
  const returns = functionReturns(fn,state.sourceCode);
  const next = new Set(seen).add(fn);
  return returns.length > 0 && returns.every(ret => approvedEmbedded(ret,fn,state) || prove(ret.argument,state,new Set(next)));
}
function branches(node,state,seen) {
  if (node.type === 'ConditionalExpression') return [node.consequent,node.alternate].every(branch => prove(branch,state,new Set(seen)));
  if (node.operator === '&&') return prove(node.right,state,seen);
  return [node.left,node.right].every(branch => prove(branch,state,new Set(seen)));
}
function proveVariable(node,state,seen) {
  const init = variable(state.sourceCode,node); return Boolean(init && prove(init,state,seen));
}
function prove(raw,state,seen = new Set()) {
  const node = unwrap(raw);
  if (isAbsent(node)) return true;
  if (seen.has(node)) return false;
  seen.add(node);
  if (node.type === 'JSXElement') return proveJSX(node,state,seen);
  if (node.type === 'JSXFragment') return proveChildren(node,state,seen);
  if (node.type === 'ConditionalExpression' || node.type === 'LogicalExpression') return branches(node,state,seen);
  if (node.type === 'Identifier') return proveVariable(node,state,seen);
  if (node.type === 'CallExpression') return proveCall(node,state,seen);
  return false;
}
function directLargeText(node,state) {
  const value = node?.type === 'Identifier' ? unwrap(variable(state.sourceCode,node)) : node;
  return value?.type === 'CallExpression' && importIdentity(state.sourceCode,value,value.callee,state.filename) === 'src/primitives/parts/use-large-text#useLargeText';
}
function guideHelper(node) {
  let fn = node.parent;
  while (fn && fn.type !== 'FunctionDeclaration') fn = fn.parent;
  return fn?.id?.name === 'withSurface' && fn.params[3]?.name === 'large' ? fn : null;
}
function guideLargeText(node,state) {
  if (state.module !== 'src/primitives/guide-panel' || node?.name !== 'large') return false;
  const fn = guideHelper(node);
  if (!fn) return false;
  let callCount = 0; let proven = true;
  walk(state.sourceCode.ast,state.sourceCode,child => {
    if (child.type !== 'CallExpression' || localFunction(state.sourceCode,child) !== fn) return;
    callCount++; proven &&= directLargeText(child.arguments[3],state);
  });
  return callCount > 0 && proven;
}
function approvedTint(node,state) {
  return isAbsent(node) || Boolean(directLargeText(node,state)) || guideLargeText(node,state);
}
function isInteractive(opening,state) {
  const identity = jsxIdentity(state.sourceCode,opening,state.filename);
  if (DECORATIVE.has(identity)) return false;
  const props = ['onPress','onLongPress','onClick','onAccessibilityAction','onValueChange','onChangeText','pressableProps'];
  const interactiveIdentity = /#(?:Pressable|TouchableOpacity|TouchableHighlight|Button|Press|RoundButton|RaisedSurface|Row|SearchField|Switch|Slider|TextInput)$/;
  return props.some(name => attr(opening,name) !== null) || interactiveIdentity.test(identity || '');
}
function solidInteractiveDescendant(element,state) {
  let interactive = false; let backed = false;
  walk(element,state.sourceCode,node => {
    if (node.type !== 'JSXElement') return;
    const identity = jsxIdentity(state.sourceCode,node,state.filename);
    if (identity === GLASS || GLASS_EXPORTS.has(identity) || DECORATIVE.has(identity)) return false;
    if (isInteractive(node.openingElement,state)) interactive = true;
    if (identity === 'src/primitives/group#Group' || hasBacking(node.openingElement,state)) backed = true;
  });
  return interactive && backed;
}
module.exports = { prove, hasBacking, approvedTint, solidInteractiveDescendant };

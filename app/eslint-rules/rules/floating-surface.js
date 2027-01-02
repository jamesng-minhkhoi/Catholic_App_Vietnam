const { isInSrc, isTestFile } = require('../lib/paths');
const { collectComponents } = require('../lib/declarations');
const { GLASS, GLASS_EXPORTS, SLOT_EXCEPTIONS, FLOATING_SLOT, NATIVE_CONTROLS, DECORATIVE } = require('../lib/floating-registry');
const { relativeModule, jsxIdentity, attr, styleFacts, functionReturns } = require('../lib/floating-ast');
const { prove, approvedTint, solidInteractiveDescendant } = require('../lib/floating-proof');

const message = 'Floating interactive surfaces must be backed by the existing GlassSurface. Keep only the exact documented exceptions; use approved glass placement/fallback.';
function annotated(component,sourceCode) {
  const nodes = [component.node,component.node.parent,component.node.parent?.parent].filter(Boolean);
  return nodes.some(node => sourceCode.getCommentsBefore(node).some(comment => /@floatingSurface\b/.test(comment.value)));
}
function componentFunction(component) {
  return component.node.type === 'VariableDeclarator' ? component.node.init : component.node;
}
function verifyProducer(component,state,context) {
  const identity = `${state.module}#${component.name}`;
  if (!GLASS_EXPORTS.has(identity) && !annotated(component,state.sourceCode)) return;
  const returns = functionReturns(componentFunction(component),state.sourceCode);
  for (const ret of returns) {
    if (!prove(ret.argument,{...state,allowed:new Set()})) context.report({node:ret.node,message});
  }
  if (!returns.length) context.report({node:component.node,message});
}
function verifySlots(opening,state,context) {
  const identity = jsxIdentity(state.sourceCode,opening,state.filename);
  for (const property of opening.attributes) {
    if (property.type !== 'JSXAttribute') continue;
    const name = property.name.name;
    const key = `${identity}:${name}`;
    if (!SLOT_EXCEPTIONS.has(key) && !FLOATING_SLOT.test(name)) continue;
    const allowed = new Set([...GLASS_EXPORTS,...(SLOT_EXCEPTIONS.get(key) || [])]);
    if (!prove(attr(opening,name),{...state,allowed})) context.report({node:property,message});
  }
}
function withinGlass(node,state) {
  let ancestor = node.parent;
  while (ancestor) {
    if (ancestor.type === 'JSXElement' && jsxIdentity(state.sourceCode,ancestor,state.filename) === GLASS) return true;
    ancestor = ancestor.parent;
  }
  return false;
}
function positioned(opening,state) {
  const identity = jsxIdentity(state.sourceCode,opening,state.filename);
  return (identity === 'src/primitives/parts/box#Box' && attr(opening,'corner') !== null) ||
    styleFacts(attr(opening,'style'),state.sourceCode).some(fact => fact.positioned);
}
function verifyPositioned(element,state,context) {
  const opening = element.openingElement;
  const identity = jsxIdentity(state.sourceCode,opening,state.filename);
  if (identity === GLASS || NATIVE_CONTROLS.has(identity) || DECORATIVE.has(identity)) return;
  if (!positioned(opening,state) || withinGlass(element,state)) return;
  if (solidInteractiveDescendant(element,state)) context.report({node:opening,message});
}
module.exports = {
  meta: { type:'problem', docs:{description:'Enforce approved GlassSurface backing for floating interactive surfaces and slots'}, schema:[] },
  create(context) {
    const filename = context.filename || context.getFilename();
    if (!isInSrc(filename) || isTestFile(filename)) return {};
    const state = { filename, sourceCode:context.sourceCode,module:relativeModule(filename) };
    return {
      Program(program) { collectComponents(program).forEach(component => verifyProducer(component,state,context)); },
      JSXOpeningElement(opening) {
        if (jsxIdentity(state.sourceCode,opening,state.filename) === GLASS && !approvedTint(attr(opening,'readableTint'),state)) {
          context.report({node:opening,message:'Do not force readableTint on ordinary floating glass. Only the verified useLargeText accessibility path may select the approved tinted fallback.'});
        }
        verifySlots(opening,state,context);
      },
      JSXElement(element) { verifyPositioned(element,state,context); },
    };
  },
};

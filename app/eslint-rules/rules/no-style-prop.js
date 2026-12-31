const { isInFolders } = require('../lib/paths');

const BANNED_PROPS = new Set(['style', 'color', 'fontSize', 'className']);
const BANNED_TYPE_REF = /^(?:View|Text|Pressable|Image|TextInput|ScrollView|FlatList|SectionList|Touchable\w+)Props$/;
const SKIP_KEYS = new Set(['parent', 'loc', 'range']);

const isPropsName = (name) => typeof name === 'string' && /Props$/.test(name);
const isBannedPropName = (name) => BANNED_PROPS.has(name) || (typeof name === 'string' && /Style$/.test(name));

const memberKey = (member) => {
  if (!member.key) return null;
  if (member.key.type === 'Identifier') return member.key.name;
  if (member.key.type === 'Literal') return String(member.key.value);
  return null;
};

const collectMembers = (node, out) => {
  if (!node) return;
  if (node.type === 'TSTypeLiteral') {
    out.push(...node.members);
    return;
  }
  if (node.type === 'TSIntersectionType' || node.type === 'TSUnionType') {
    for (const type of node.types) collectMembers(type, out);
  }
};

const getMembers = (node) => {
  if (node.type === 'TSInterfaceDeclaration') return node.body.body;
  const members = [];
  collectMembers(node.typeAnnotation, members);
  return members;
};

const getRawRoots = (node) => {
  if (node.type === 'TSInterfaceDeclaration') return node.extends || [];
  return [node.typeAnnotation];
};

const isRawPropsRef = (node) => {
  if (!node || node.type !== 'TSTypeReference' || !node.typeName) return false;
  if (node.typeName.type !== 'Identifier') return false;
  return BANNED_TYPE_REF.test(node.typeName.name);
};

const collectRawPropsRefs = (value, out) => {
  if (!value || typeof value !== 'object') return;
  if (Array.isArray(value)) {
    for (const item of value) collectRawPropsRefs(item, out);
    return;
  }
  if (isRawPropsRef(value)) out.push(value);
  for (const key of Object.keys(value)) {
    if (!SKIP_KEYS.has(key)) collectRawPropsRefs(value[key], out);
  }
};

const reportMembers = (context, members) => {
  for (const member of members) {
    const key = memberKey(member);
    if (isBannedPropName(key)) {
      context.report({ node: member, message: `Props may not declare "${key}".` });
    }
  }
};

const reportRawRefs = (context, node) => {
  const refs = [];
  for (const root of getRawRoots(node)) collectRawPropsRefs(root, refs);
  for (const ref of refs) {
    context.report({
      node: ref,
      message: `Props may not extend raw React Native props "${ref.typeName.name}".`,
    });
  }
};

module.exports = {
  meta: {
    type: 'problem',
    docs: { description: 'Ban style and colour props and any in part props types' },
    schema: [],
  },
  create(context) {
    const filename = context.filename || context.getFilename();
    if (!isInFolders(filename, ['primitives', 'components'])) return {};

    const propsStack = [];

    const enterDeclaration = (node) => {
      const active = isPropsName(node.id && node.id.name);
      propsStack.push(active);
      if (!active) return;
      reportMembers(context, getMembers(node));
      reportRawRefs(context, node);
    };

    return {
      TSInterfaceDeclaration: enterDeclaration,
      TSTypeAliasDeclaration: enterDeclaration,
      'TSInterfaceDeclaration:exit'() {
        propsStack.pop();
      },
      'TSTypeAliasDeclaration:exit'() {
        propsStack.pop();
      },
      TSAnyKeyword(node) {
        if (propsStack.some(Boolean)) {
          context.report({ node, message: 'Props may not accept any. Use a token name or a real type.' });
        }
      },
    };
  },
};

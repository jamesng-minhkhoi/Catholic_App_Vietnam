const { isInFolders, isTestFile } = require('../lib/paths');
const { hasLetters, readsAsWords } = require('../lib/words');
const { valuePosition, shouldIgnore } = require('../lib/word-context');

const makeReport = (context, node, value) => {
  context.report({ node, message: `Raw word "${String(value).trim()}" must come from src/i18n.` });
};

const isForced = (node, value) => {
  const { directChild, wordProp } = valuePosition(node);
  return (directChild || wordProp) && hasLetters(value);
};

const checkString = (context, node, value) => {
  if (shouldIgnore(node, value)) return;
  if (isForced(node, value) || readsAsWords(value)) makeReport(context, node, value);
};

const firstBadQuasi = (node) => {
  const forced = isForced(node, node.quasis.map((quasi) => quasi.value.cooked || quasi.value.raw).join(''));
  for (const quasi of node.quasis) {
    const value = quasi.value.cooked || quasi.value.raw;
    if (!value) continue;
    if ((forced && hasLetters(value)) || readsAsWords(value)) return { quasi, value };
  }
  return null;
};

const checkTemplate = (context, node) => {
  const joined = node.quasis.map((quasi) => quasi.value.cooked || quasi.value.raw).join('');
  if (shouldIgnore(node, joined)) return;
  const found = firstBadQuasi(node);
  if (found) makeReport(context, found.quasi, found.value);
};

module.exports = {
  meta: {
    type: 'problem',
    docs: { description: 'Ban raw user-visible words in parts, screens and routes' },
    schema: [],
  },
  create(context) {
    const filename = context.filename || context.getFilename();
    if (isTestFile(filename)) return {};
    if (!isInFolders(filename, ['primitives', 'components', 'screens', 'app'])) return {};

    return {
      JSXText(node) {
        if (hasLetters(node.value)) makeReport(context, node, node.value);
      },
      Literal(node) {
        if (typeof node.value === 'string') checkString(context, node, node.value);
      },
      TemplateLiteral(node) {
        checkTemplate(context, node);
      },
    };
  },
};

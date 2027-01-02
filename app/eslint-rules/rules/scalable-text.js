const { unwrap, propertyKey } = require('../lib/ast');
const { norm, isInFolders, withoutExt } = require('../lib/paths');

const FIXED_TEXT_FILES = new Set(['today-mark', 'tab-bar']);

// Only a plain `true` is accepted, so a variable cannot carry `false` past the check.
const isPlainTrue = (node) => {
  const value = unwrap(node);
  return Boolean(value) && value.type === 'Literal' && value.value === true;
};

module.exports = {
  meta: {
    type: 'problem',
    docs: { description: 'Restrict fixed text scaling and Haven illustration and heading limits' },
    schema: [],
  },
  create(context) {
    const filename = context.filename || context.getFilename();
    if (isInFolders(filename, ['primitives']) && FIXED_TEXT_FILES.has(withoutExt(filename))) return {};

    const report = (node, name) => {
      context.report({
        node,
        message: `"${name}" is only allowed in today-mark and tab-bar. Text must scale with the phone.`,
      });
    };

    return {
      JSXAttribute(node) {
        const name = node.name && node.name.name;
        if (name === 'maxFontSizeMultiplier') {
          report(node, name);
          return;
        }
        if (name !== 'allowFontScaling') return;
        const value = node.value;
        if (!value) return;
        if (!isPlainTrue(value.type === 'JSXExpressionContainer' ? value.expression : value)) report(node, name);
      },
      Property(node) {
        const name = propertyKey(node);
        if (name === 'maxFontSizeMultiplier' && /(?:^|\/)src\/primitives\/welcome-frame\.tsx$/.test(norm(filename))
          && [1, 2].includes(node.value.value)) return;
        // Shared display title and single-line search hint cap leaves body/reader scaling unrestricted.
        if (name === 'maxFontSizeMultiplier' && /(?:^|\/)src\/primitives\/parts\/text-scale-context\.ts$/.test(norm(filename))
          && node.value.value === 2) return;
        if (name === 'maxFontSizeMultiplier') {
          report(node, name);
          return;
        }
        if (name === 'allowFontScaling' && !isPlainTrue(node.value)) report(node, name);
      },
    };
  },
};

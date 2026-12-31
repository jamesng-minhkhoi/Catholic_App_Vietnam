const EM_DASH = String.fromCharCode(0x2014);

module.exports = {
  meta: {
    type: 'problem',
    docs: { description: 'Ban the em dash in every string' },
    schema: [],
  },
  create(context) {
    const report = (node) => {
      context.report({ node, message: 'Use a hyphen or rewrite the sentence without an em dash.' });
    };

    return {
      Literal(node) {
        if (typeof node.value === 'string' && node.value.includes(EM_DASH)) report(node);
      },
      TemplateElement(node) {
        const raw = node.value.raw || '';
        const cooked = node.value.cooked || '';
        if (raw.includes(EM_DASH) || cooked.includes(EM_DASH)) report(node);
      },
      JSXText(node) {
        if (node.value.includes(EM_DASH)) report(node);
      },
    };
  },
};

const { propertyKey } = require('../lib/ast');
const { isGeneratedTokens, isInSrc } = require('../lib/paths');
const { evaluate, collectNumericConstants } = require('../lib/numeric');
const { SIZE_KEYS, FLEX_KEYS } = require('../lib/style-keys');

const NAMED_COLORS = new Set(
  (
    'aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown ' +
    'burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan ' +
    'darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid ' +
    'darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet ' +
    'deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ' +
    'ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki ' +
    'lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow ' +
    'lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray ' +
    'lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine ' +
    'mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise ' +
    'mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab ' +
    'orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff ' +
    'peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown ' +
    'seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan ' +
    'teal thistle tomato transparent turquoise violet wheat white whitesmoke yellow yellowgreen'
  ).split(' '),
);

const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const HEX_TEMPLATE = /^#[0-9a-f]+/i;
const FUNCTION_COLOR = /^(?:rgb|rgba|hsl|hsla)\s*\(/i;

const isColorValue = (value) => {
  const text = value.trim();
  return HEX_COLOR.test(text) || FUNCTION_COLOR.test(text) || NAMED_COLORS.has(text.toLowerCase());
};

const isAllowedNumber = (value, key) => FLEX_KEYS.has(key) || value === 0 || value === 1 || value === -1;

const isTypePosition = (node) => node.parent && node.parent.type === 'TSLiteralType';

// `tone="red"` and `background="red"` name the approved red token, it is not the CSS colour.
const isToneToken = (node) => {
  if (node.value !== 'red') return false;
  let current = node.parent;
  while (current && ['ConditionalExpression', 'LogicalExpression', 'JSXExpressionContainer'].includes(current.type)) {
    current = current.parent;
  }
  return Boolean(current) && current.type === 'JSXAttribute' && ['tone', 'background'].includes(current.name.name);
};

const templateStart = (node) => {
  const first = node.quasis[0];
  if (!first) return '';
  return first.value.cooked || first.value.raw || '';
};

module.exports = {
  meta: {
    type: 'problem',
    docs: { description: 'Ban raw colour strings and raw size numbers outside tokens' },
    schema: [],
  },
  create(context) {
    const filename = context.filename || context.getFilename();
    if (isGeneratedTokens(filename) || !isInSrc(filename)) return {};

    let constants = new Map();

    const reportColor = (node, value) => {
      context.report({
        node,
        message: `Raw colour "${String(value).trim()}" is not allowed. Use a theme colour token.`,
      });
    };

    const checkKeyValue = (node, key, valueNode) => {
      if (!key || !valueNode) return;
      if (!SIZE_KEYS.has(key) && !FLEX_KEYS.has(key)) return;
      const value = evaluate(valueNode, constants);
      if (value === null || isAllowedNumber(value, key)) return;
      context.report({
        node: valueNode,
        message: `Raw size value ${value} for "${key}" is not allowed. Use a theme token.`,
      });
    };

    return {
      Program(node) {
        constants = collectNumericConstants(node);
      },
      Literal(node) {
        if (isTypePosition(node) || isToneToken(node)) return;
        if (typeof node.value === 'string' && isColorValue(node.value)) reportColor(node, node.value);
      },
      TemplateLiteral(node) {
        const start = templateStart(node);
        if (HEX_TEMPLATE.test(start) || (node.expressions.length === 0 && isColorValue(start))) reportColor(node, start);
      },
      Property(node) {
        checkKeyValue(node, propertyKey(node), node.value);
      },
      JSXAttribute(node) {
        const name = node.name && node.name.name;
        if (typeof name !== 'string' || node.value?.type !== 'JSXExpressionContainer') return;
        checkKeyValue(node, name, node.value.expression);
      },
    };
  },
};

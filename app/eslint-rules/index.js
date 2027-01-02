const rules = {
  'floating-surface': require('./rules/floating-surface'),
  'no-raw-values': require('./rules/no-raw-values'),
  'no-inline-style': require('./rules/no-inline-style'),
  'no-raw-native': require('./rules/no-raw-native'),
  'no-style-prop': require('./rules/no-style-prop'),
  'listed-parts-only': require('./rules/listed-parts-only'),
  'scalable-text': require('./rules/scalable-text'),
  'no-forced-scheme': require('./rules/no-forced-scheme'),
  'no-raw-words': require('./rules/no-raw-words'),
  'screens-compose-only': require('./rules/screens-compose-only'),
  'no-em-dash': require('./rules/no-em-dash'),
  'route-files-thin': require('./rules/route-files-thin'),
  'imports-allowlist': require('./rules/imports-allowlist'),
  'no-create-element': require('./rules/no-create-element'),
  'no-type-casts': require('./rules/no-type-casts'),
};

module.exports = { rules };

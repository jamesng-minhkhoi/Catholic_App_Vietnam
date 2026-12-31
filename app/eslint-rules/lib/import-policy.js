const RELATIVE_PATH = /^\.{1,2}\//;
const ALIAS_PATH = /^@\//;
// Colours and sizes reach parts through useTheme() only, never from the raw values file.
const RAW_VALUES = /(?:^|\/)tokens(?:\.generated)?(?:\.ts)?$/;
const LAYOUT_PACKAGES = new Set([
  'expo-font',
  'expo-splash-screen',
  '@expo-google-fonts/hanken-grotesk',
  'react-native-gesture-handler',
  'react-native-safe-area-context',
]);

const isRelative = (source) => RELATIVE_PATH.test(source);
const isAlias = (source) => ALIAS_PATH.test(source);
const isTypeOnly = (specifier) => specifier.importKind === 'type' || specifier.exportKind === 'type';

const isLayoutSource = (folder, source, isLayout) => folder === 'app' && isLayout && LAYOUT_PACKAGES.has(source);

const allowedSource = (folder, source, isLayout) => {
  if (source === 'react') return true;
  if (RAW_VALUES.test(source)) return false;
  if (isRelative(source) || isAlias(source)) return true;
  if (folder === 'screens') return source === 'expo-router';
  if (folder === 'components') return false;
  if (folder === 'app') return source === 'expo-router' || source.startsWith('expo-router/') || isLayoutSource(folder, source, isLayout);
  return false;
};

const sideEffect = () => ({ type: 'SideEffect' });

const valueSpecifiers = (node) => {
  if (node.importKind === 'type' || node.exportKind === 'type') return [];
  const specifiers = node.specifiers || [];
  if (!specifiers.length) return [sideEffect()];
  return specifiers.filter((specifier) => !isTypeOnly(specifier));
};

const namedSpecifier = (specifier) => {
  if (specifier.type !== 'ImportSpecifier' && specifier.type !== 'ExportSpecifier') return null;
  const target = specifier.type === 'ExportSpecifier' ? specifier.local : specifier.imported;
  if (!target) return null;
  if (target.type === 'Identifier') return target.name;
  if (target.type === 'Literal') return target.value;
  return null;
};

const isStyleSheetSpecifier = (specifier) => namedSpecifier(specifier) === 'StyleSheet';

const isComponentReactNative = (node) => {
  const values = valueSpecifiers(node);
  if (!values.length) return false;
  if (values.some((specifier) => specifier.type === 'SideEffect')) return true;
  return values.some((specifier) => !isStyleSheetSpecifier(specifier));
};

const hasValueExport = (node) => {
  if (node.type === 'ExportAllDeclaration') {
    return node.exportKind !== 'type';
  }
  return valueSpecifiers(node).length > 0;
};

const isAllowedImportSource = (folder, source, isLayout, node) => {
  if (allowedSource(folder, source, isLayout)) return true;
  if (folder !== 'components' || source !== 'react-native') return false;
  return !isComponentReactNative(node);
};

module.exports = {
  allowedSource,
  hasValueExport,
  isAllowedImportSource,
  valueSpecifiers,
};

const { srcFolder } = require('../lib/paths');

const RN_VIEWS = new Set([
  'View',
  'Text',
  'Pressable',
  'Image',
  'ScrollView',
  'FlatList',
  'TextInput',
  'Switch',
  'Modal',
  'GestureDetector',
]);

const BANNED_MODULES = [
  'expo-image',
  'expo-blur',
  'expo-glass-effect',
  'expo-linear-gradient',
  'react-native-svg',
  'expo-symbols',
  '@expo/ui',
  'react-native-screens',
  'react-native-gesture-handler',
];

const REANIMATED_COMPONENTS = new Set(['Animated', 'createAnimatedComponent', 'LayoutAnimationConfig']);

const isRnView = (name) => RN_VIEWS.has(name) || name.startsWith('Touchable');

const isBannedModule = (source) => BANNED_MODULES.some((name) => source === name || source.startsWith(`${name}/`));

const isReanimatedComponent = (name) => {
  if (!name || name === 'Easing') return false;
  if (isRnView(name) || REANIMATED_COMPONENTS.has(name)) return true;
  return /^Animated/.test(name) || /(?:In|Out|Transition)$/.test(name);
};

const isTypeOnly = (specifier) => specifier.importKind === 'type' || specifier.exportKind === 'type';

const hasValueSpecifier = (node) => {
  if (node.importKind === 'type' || node.exportKind === 'type') return false;
  const specifiers = node.specifiers || [];
  if (specifiers.length === 0) return true;
  return specifiers.some((specifier) => !isTypeOnly(specifier));
};

const report = (context, node, message) => context.report({ node, message });

const checkReactNative = (context, node, inScreens) => {
  if (inScreens) {
    report(context, node, 'Screens may not import from react-native.');
    return;
  }
  if (node.importKind === 'type') return;
  const bad = node.specifiers.find((specifier) => {
    if (isTypeOnly(specifier)) return false;
    if (specifier.type === 'ImportDefaultSpecifier' || specifier.type === 'ImportNamespaceSpecifier') return true;
    return isRnView(specifier.imported && specifier.imported.name);
  });
  if (bad) report(context, node, 'Raw React Native views are only allowed in src/primitives.');
};

const checkReanimated = (context, node, inScreens) => {
  if (inScreens) {
    report(context, node, 'Screens may not import from react-native-reanimated.');
    return;
  }
  if (node.importKind === 'type') return;
  const bad = node.specifiers.find((specifier) => {
    if (isTypeOnly(specifier)) return false;
    if (specifier.type !== 'ImportSpecifier') return true;
    return isReanimatedComponent(specifier.imported && specifier.imported.name);
  });
  if (bad) report(context, node, 'Reanimated components are only allowed in src/primitives.');
};

const checkImport = (context, node, folder) => {
  if (folder === 'primitives') return;
  const source = String(node.source.value || '');
  if (isBannedModule(source)) {
    if (hasValueSpecifier(node)) {
      report(context, node, `Importing "${source}" is only allowed in src/primitives.`);
    }
    return;
  }
  if (source === 'react-native') checkReactNative(context, node, folder === 'screens');
  if (source === 'react-native-reanimated') checkReanimated(context, node, folder === 'screens');
};

const checkReExport = (context, node, folder) => {
  if (!node.source || folder === 'primitives') return;
  const source = String(node.source.value || '');
  if (isBannedModule(source) && hasValueSpecifier(node)) {
    report(context, node, `Re-exporting "${source}" is only allowed in src/primitives.`);
  }
};

module.exports = {
  meta: {
    type: 'problem',
    docs: { description: 'Ban raw React Native and Expo UI imports outside primitives' },
    schema: [],
  },
  create(context) {
    const filename = context.filename || context.getFilename();
    const folder = srcFolder(filename);

    return {
      ImportDeclaration(node) {
        checkImport(context, node, folder);
      },
      ExportNamedDeclaration(node) {
        checkReExport(context, node, folder);
      },
      ExportAllDeclaration(node) {
        checkReExport(context, node, folder);
      },
    };
  },
};

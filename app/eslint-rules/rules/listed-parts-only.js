const { loadParts, kebabCase } = require('../lib/parts');
const { norm } = require('../lib/paths');
const { collectComponents } = require('../lib/declarations');

const layerMatch = (filename) => {
  const match = norm(filename).match(/(?:^|\/)src\/(primitives|components)\/(.+)$/);
  if (!match) return null;
  return { layer: match[1], rel: match[2] };
};

const hasNamedExport = (program, name) =>
  program.body.some((statement) => {
    if (statement.type !== 'ExportNamedDeclaration') return false;
    if (statement.declaration) {
      const declaration = statement.declaration;
      if (declaration.type === 'VariableDeclaration') {
        return declaration.declarations.some(
          (item) => item.id && item.id.type === 'Identifier' && item.id.name === name,
        );
      }
      if (declaration.id && declaration.id.name === name) return true;
    }
    return statement.specifiers.some((specifier) => {
      const exported = specifier.exported;
      return exported && (exported.name === name || exported.value === name);
    });
  });

const subfolderMessage = (layer, segments) => {
  if (layer === 'primitives' && segments[0] === 'parts') return null;
  if (layer === 'components') {
    return 'Only src/primitives/parts may hold helpers; shared parts cannot use subfolders.';
  }
  return 'Helpers must live inside a parts/ folder next to the part.';
};

const reportClass = (context, component) => {
  context.report({
    node: component.node,
    message: 'Class components are not allowed; parts are function components.',
  });
};

const reportComponentList = (context, node, part, components) => {
  if (!hasNamedExport(node, part)) {
    context.report({ node, message: `File must export the named part ${part}.` });
    return;
  }
  for (const component of components) {
    if (!component.exported) continue;
    if (component.kind === 'class') {
      reportClass(context, component);
      continue;
    }
    if (component.name === part) continue;
    context.report({
      node: component.node,
      message: `One exported component per file, named ${part} to match the file name.`,
    });
  }
};

const reportLocalComponents = (context, components) => {
  for (const component of components) {
    if (component.exported) continue;
    if (component.kind === 'class') {
      reportClass(context, component);
      continue;
    }
    context.report({
      node: component.node,
      message: 'Local components are only allowed in src/primitives/parts.',
    });
  }
};

const reportPartFolderClasses = (context, node) => {
  for (const component of collectComponents(node)) {
    if (component.kind === 'class') reportClass(context, component);
  }
};

const checkProgram = (context, node, match) => {
  const parts = loadParts()[match.layer];
  const segments = match.rel.split('/');
  const file = segments[segments.length - 1];
  const base = file.replace(/\.[^.]+$/, '');

  if (file.startsWith('index.')) {
    context.report({ node, message: 'Barrel index files are not allowed in parts folders.' });
    return;
  }
  if (segments.length > 1) {
    const message = subfolderMessage(match.layer, segments);
    if (message) context.report({ node, message });
    else reportPartFolderClasses(context, node);
    return;
  }

  const part = Array.from(parts).find((name) => kebabCase(name) === base);
  if (!part) {
    context.report({
      node,
      message: `"${file}" must be the kebab-case name of a part listed in design/COMPONENTS.md.`,
    });
    return;
  }

  const components = collectComponents(node);
  reportComponentList(context, node, part, components);
  reportLocalComponents(context, components);
};

module.exports = {
  meta: {
    type: 'problem',
    docs: { description: 'Only listed kebab-case part files belong in primitives and components' },
    schema: [],
  },
  create(context) {
    const filename = context.filename || context.getFilename();
    const match = layerMatch(filename);
    if (!match) return {};

    return {
      Program(node) {
        checkProgram(context, node, match);
      },
    };
  },
};

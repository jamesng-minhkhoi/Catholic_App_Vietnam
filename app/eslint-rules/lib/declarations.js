const { unwrap } = require('./ast');

const isCapitalName = (name) => typeof name === 'string' && /^[A-Z]/.test(name);

const valueKind = (node) => {
  const value = unwrap(node);
  if (!value) return null;
  if (value.type === 'ArrowFunctionExpression' || value.type === 'FunctionExpression') return 'function';
  if (value.type === 'CallExpression') return 'wrapper';
  if (value.type === 'ClassExpression') return 'class';
  return null;
};

const isFunctionValue = (node) => Boolean(valueKind(node));

const addFunction = (components, node, exported) => {
  if (!node || node.type !== 'FunctionDeclaration' || !node.id) return;
  if (!isCapitalName(node.id.name)) return;
  components.push({ name: node.id.name, node, exported, kind: 'function' });
};

const addClass = (components, node, exported) => {
  if (!node || node.type !== 'ClassDeclaration') return;
  if (node.id && !isCapitalName(node.id.name)) return;
  components.push({ name: node.id ? node.id.name : null, node, exported, kind: 'class' });
};

const addVariables = (components, declaration, exported) => {
  if (!declaration || declaration.type !== 'VariableDeclaration') return;
  for (const declarator of declaration.declarations) {
    if (!declarator.id || declarator.id.type !== 'Identifier') continue;
    if (!isCapitalName(declarator.id.name)) continue;
    const kind = valueKind(declarator.init);
    if (!kind) continue;
    components.push({ name: declarator.id.name, node: declarator, exported, kind });
  }
};

const addNamedExport = (components, aliases, statement) => {
  const declaration = statement.declaration;
  if (declaration && declaration.type === 'FunctionDeclaration') addFunction(components, declaration, true);
  else if (declaration && declaration.type === 'ClassDeclaration') addClass(components, declaration, true);
  else addVariables(components, declaration, true);
  for (const specifier of statement.specifiers || []) {
    if (specifier.local && specifier.local.name) aliases.add(specifier.local.name);
  }
};

const addDefaultExport = (components, aliases, statement) => {
  const declaration = statement.declaration;
  if (!declaration) return;
  if (declaration.type === 'FunctionDeclaration') {
    addFunction(components, declaration, true);
    return;
  }
  if (declaration.type === 'ClassDeclaration') {
    addClass(components, declaration, true);
    return;
  }
  if (declaration.type === 'Identifier') {
    aliases.add(declaration.name);
    return;
  }
  const kind = valueKind(declaration);
  if (kind) components.push({ name: null, node: declaration, exported: true, kind });
};

const handleStatement = (components, aliases, statement) => {
  if (statement.type === 'ExportNamedDeclaration') {
    addNamedExport(components, aliases, statement);
    return;
  }
  if (statement.type === 'ExportDefaultDeclaration') {
    addDefaultExport(components, aliases, statement);
    return;
  }
  if (statement.type === 'FunctionDeclaration') addFunction(components, statement, false);
  if (statement.type === 'ClassDeclaration') addClass(components, statement, false);
  if (statement.type === 'VariableDeclaration') addVariables(components, statement, false);
};

const collectComponents = (program) => {
  const components = [];
  const aliases = new Set();
  for (const statement of program.body) handleStatement(components, aliases, statement);
  for (const component of components) {
    if (component.name && aliases.has(component.name)) component.exported = true;
  }
  return components;
};

const addDeclarationNames = (names, declaration) => {
  if (!declaration) return;
  if ((declaration.type === 'FunctionDeclaration' || declaration.type === 'ClassDeclaration') && declaration.id) {
    names.add(declaration.id.name);
    return;
  }
  if (declaration.type !== 'VariableDeclaration') return;
  for (const declarator of declaration.declarations) {
    if (declarator.id && declarator.id.type === 'Identifier') names.add(declarator.id.name);
  }
};

const collectExportedNames = (program) => {
  const names = new Set();
  for (const statement of program.body) {
    if (statement.type === 'ExportNamedDeclaration') {
      addDeclarationNames(names, statement.declaration);
      for (const specifier of statement.specifiers || []) {
        if (specifier.local && specifier.local.name) names.add(specifier.local.name);
      }
    }
    if (statement.type === 'ExportDefaultDeclaration') {
      addDeclarationNames(names, statement.declaration);
      if (statement.declaration && statement.declaration.type === 'Identifier') {
        names.add(statement.declaration.name);
      }
    }
  }
  return names;
};

module.exports = {
  isCapitalName,
  valueKind,
  isFunctionValue,
  collectComponents,
  collectExportedNames,
};

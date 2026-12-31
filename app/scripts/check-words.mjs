import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import ts from 'typescript';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VI_PATH = path.join(ROOT, 'src/i18n/vi.ts');
const EN_PATH = path.join(ROOT, 'src/i18n/en.ts');

const unwrap = (node) => {
  let current = node;
  while (current && (ts.isAsExpression(current) || ts.isSatisfiesExpression(current) || ts.isParenthesizedExpression(current))) {
    current = current.expression;
  }
  return current;
};

const propertyName = (name) => {
  if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNoSubstitutionTemplateLiteral(name)) {
    return name.text;
  }
  if (ts.isNumericLiteral(name)) return name.text;
  return null;
};

const emptyValue = (value) => {
  const node = unwrap(value);
  if (!node) return false;
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text.trim() === '';
  return false;
};

const collectObject = (object, prefix, keys, empties) => {
  for (const property of object.properties) {
    if (ts.isSpreadAssignment(property)) continue;
    if (ts.isMethodDeclaration(property) || ts.isGetAccessorDeclaration(property)) continue;
    const key = propertyName(property.name);
    if (!key) continue;
    const full = prefix ? `${prefix}.${key}` : key;
    const initializer = property.initializer || (ts.isShorthandPropertyAssignment(property) ? property.name : null);
    if (!initializer) continue;
    const value = unwrap(initializer);
    if (ts.isObjectLiteralExpression(value)) {
      collectObject(value, full, keys, empties);
      continue;
    }
    keys.add(full);
    if (emptyValue(value)) empties.push(full);
  }
};

const rootObjects = (sourceFile) => {
  const roots = [];
  for (const statement of sourceFile.statements) {
    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        const value = declaration.initializer && unwrap(declaration.initializer);
        if (value && ts.isObjectLiteralExpression(value)) roots.push(value);
      }
    }
    if (ts.isExportAssignment(statement)) {
      const value = unwrap(statement.expression);
      if (value && ts.isObjectLiteralExpression(value)) roots.push(value);
    }
  }
  return roots;
};

const readFile = (file) => {
  const source = readFileSync(file, 'utf8');
  const sourceFile = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const keys = new Set();
  const empties = [];
  for (const root of rootObjects(sourceFile)) collectObject(root, '', keys, empties);
  return { keys, empties };
};

const fail = (message) => {
  console.error(message);
  return false;
};

const main = () => {
  if (!existsSync(VI_PATH)) return fail('Missing src/i18n/vi.ts');
  if (!existsSync(EN_PATH)) return fail('Missing src/i18n/en.ts');
  const vi = readFile(VI_PATH);
  const en = readFile(EN_PATH);
  const errors = [];
  for (const key of vi.empties) errors.push(`vi.ts has an empty value for "${key}"`);
  for (const key of en.empties) errors.push(`en.ts has an empty value for "${key}"`);
  for (const key of vi.keys) {
    if (!en.keys.has(key)) errors.push(`en.ts is missing key "${key}"`);
  }
  for (const key of en.keys) {
    if (!vi.keys.has(key)) errors.push(`vi.ts is missing key "${key}"`);
  }
  if (errors.length) {
    for (const error of errors) console.error(error);
    process.exit(1);
  }
  console.log(`Words check passed: ${vi.keys.size} keys in vi.ts and en.ts.`);
};

main();

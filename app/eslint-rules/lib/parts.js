const fs = require('node:fs');
const path = require('node:path');

const DOC_PATH = path.resolve(__dirname, '../../../design/COMPONENTS.md');

let cached = null;

const addName = (set, value) => {
  const name = value.replace(/`/g, '').replace(/\*/g, '').trim();
  if (name && /^[A-Z][A-Za-z0-9]*$/.test(name)) set.add(name);
};

const sectionFor = (title) => {
  const lower = title.toLowerCase();
  if (lower.startsWith('primitives') || lower.startsWith('base primitives')) return 'primitives';
  if (lower.startsWith('shared components')) return 'components';
  return null;
};

const addBullet = (parts, current, line) => {
  const bullet = line.match(/^-\s+`([^`]+)`/);
  if (!bullet) return false;
  addName(parts[current], bullet[1]);
  return true;
};

const addRow = (parts, current, line) => {
  if (!line.startsWith('|')) return;
  const cells = line.split('|').slice(1, -1).map((cell) => cell.trim());
  if (!cells.length) return;
  if (/^:?-{3,}/.test(cells[0]) || cells[0] === 'Part') return;
  addName(parts[current], cells[0]);
};

const parseSection = (lines) => {
  const parts = { primitives: new Set(), components: new Set() };
  let current = null;
  for (const line of lines) {
    const heading = line.match(/^###\s+(.+?)\s*$/);
    if (heading) {
      current = sectionFor(heading[1]);
      continue;
    }
    if (!current) continue;
    if (!addBullet(parts, current, line)) addRow(parts, current, line);
  }
  return parts;
};

const loadParts = () => {
  if (cached) return cached;
  const markdown = fs.readFileSync(DOC_PATH, 'utf8');
  const start = markdown.search(/^## Layer\s*$/m);
  const rest = start === -1 ? markdown : markdown.slice(start);
  const next = rest.slice(1).search(/\n## /);
  const body = next === -1 ? rest : rest.slice(0, next + 1);
  cached = parseSection(body.split(/\r?\n/));
  return cached;
};

const kebabCase = (name) =>
  name
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase();

module.exports = { loadParts, kebabCase, DOC_PATH };

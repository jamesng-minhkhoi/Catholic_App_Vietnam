import { readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs']);
const PATTERNS = [
  { label: 'eslint-disable', regex: /eslint-disable/g },
  { label: '@ts-ignore', regex: /@ts-ignore/g },
  { label: '@ts-expect-error', regex: /@ts-expect-error/g },
  { label: '@ts-nocheck', regex: /@ts-nocheck/g },
  { label: '.only', regex: /\.only\b/g },
  { label: '.skip', regex: /\.skip\b/g },
];

const walk = (dir) => {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) files.push(...walk(full));
    else if (EXTENSIONS.has(path.extname(entry))) files.push(full);
  }
  return files;
};

const lineOf = (text, index) => text.slice(0, index).split('\n').length;

const main = () => {
  const findings = [];
  for (const file of walk(SRC)) {
    const text = readFileSync(file, 'utf8');
    for (const pattern of PATTERNS) {
      pattern.regex.lastIndex = 0;
      let match = pattern.regex.exec(text);
      while (match) {
        const relative = path.relative(ROOT, file).replace(/\\/g, '/');
        findings.push(`${relative}:${lineOf(text, match.index)}: ${pattern.label}`);
        match = pattern.regex.exec(text);
      }
    }
  }
  if (findings.length) {
    for (const finding of findings) console.error(finding);
    process.exit(1);
  }
  console.log('Suppression check passed.');
};

main();

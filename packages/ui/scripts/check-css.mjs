import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const uiDir = resolve(here, '..');
const root = resolve(uiDir, '../..');
const tokensDir = join(root, 'packages/tokens');
const tokensPackage = JSON.parse(readFileSync(join(tokensDir, 'package.json'), 'utf8'));

const problems = [];
const visited = new Set();
const definitions = new Set();
const uses = new Map();
const externalImports = new Set(['tailwindcss', 'tw-animate-css', 'shadcn/tailwind.css']);

function exportTarget(target) {
  if (typeof target === 'string') return target;
  return target?.import ?? target?.default ?? target?.require ?? null;
}

function resolvePackageExport(specifier) {
  const match = specifier.match(/^(@[^/]+\/[^/]+)(?:\/(.+))?$/);
  if (!match) return null;

  const [, name, subpath] = match;
  if (name !== '@repo/tokens') return null;

  const key = subpath ? `./${subpath}` : '.';
  const target = exportTarget(tokensPackage.exports?.[key]);
  return target ? resolve(tokensDir, target) : null;
}

function resolveImport(specifier, fromFile) {
  if (specifier.startsWith('.') || specifier.startsWith('/')) {
    const target = resolve(dirname(fromFile), specifier);
    return existsSync(target) ? target : `${target}.css`;
  }

  return resolvePackageExport(specifier);
}

function collect(file) {
  if (visited.has(file)) return;
  visited.add(file);

  if (!existsSync(file)) {
    problems.push(`missing CSS file: ${file}`);
    return;
  }

  const css = readFileSync(file, 'utf8');

  for (const match of css.matchAll(/(--[\w-]+)\s*:/g)) {
    definitions.add(match[1]);
  }

  for (const match of css.matchAll(/var\(\s*(--[\w-]+)/g)) {
    const name = match[1];
    if (!uses.has(name)) uses.set(name, new Set());
    uses.get(name).add(file);
  }

  for (const match of css.matchAll(/@import\s+(?:url\()?\s*['"]([^'"]+)['"]\s*\)?/g)) {
    const specifier = match[1];
    if (externalImports.has(specifier)) continue;

    const target = resolveImport(specifier, file);

    if (!target) {
      problems.push(`unresolved @import "${specifier}" in ${file}`);
      continue;
    }

    collect(target);
  }
}

collect(join(tokensDir, 'src/tokens.css'));
collect(join(uiDir, 'src/styles.css'));

for (const [name, files] of uses) {
  if (definitions.has(name)) continue;
  for (const file of files) {
    problems.push(`undefined ${name} in ${file}`);
  }
}

if (problems.length > 0) {
  console.error('css:check failed');
  for (const problem of problems) console.error(`- ${problem}`);
  process.exit(1);
}

console.log(`css:check ok: ${definitions.size} vars, ${uses.size} used`);

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const uiDir = resolve(here, '..');
const srcDir = join(uiDir, 'src');
const uiPackage = JSON.parse(readFileSync(join(uiDir, 'package.json'), 'utf8'));

const problems = [];

for (const [key, value] of Object.entries(uiPackage.exports ?? {})) {
  const targets = typeof value === 'string' ? [value] : Object.values(value);
  for (const target of targets) {
    if (typeof target !== 'string') continue;
    if (target.includes('*')) continue;
    if (!existsSync(resolve(uiDir, target))) {
      problems.push(`exports["${key}"] points to missing ${target}`);
    }
  }
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

const indexFile = join(srcDir, 'index.ts');
if (!existsSync(indexFile)) {
  problems.push('missing src/index.ts');
} else {
  const index = readFileSync(indexFile, 'utf8');
  const exported = new Set();

  for (const match of index.matchAll(
    /export\s+(?:type\s+)?(?:\{[^}]*\}|\*)\s+from\s+['"]\.\/([^'"]+)['"]/g,
  )) {
    exported.add(match[1].replace(/\.(tsx|ts)$/, ''));
  }

  const components = walk(srcDir)
    .map((file) => relative(srcDir, file))
    .filter(
      (file) =>
        file.endsWith('.tsx') &&
        !file.endsWith('.stories.tsx') &&
        !file.endsWith('.test.tsx') &&
        !file.endsWith('.spec.tsx') &&
        !file.startsWith('lib/') &&
        !file.startsWith('hooks/') &&
        !file.startsWith('icons/'),
    )
    .map((file) => file.slice(0, -'.tsx'.length));

  for (const name of components) {
    if (!exported.has(name)) {
      problems.push(`src/${name}.tsx is not exported from src/index.ts`);
    }
  }
}

if (problems.length > 0) {
  console.error('exports:check failed');
  for (const problem of problems) console.error(`- ${problem}`);
  process.exit(1);
}

console.log('exports:check ok');

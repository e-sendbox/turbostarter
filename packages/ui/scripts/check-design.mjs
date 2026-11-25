import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const uiDir = resolve(here, '..');
const componentsDir = join(uiDir, 'src/components');

const problems = [];

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

if (existsSync(componentsDir)) {
  for (const file of walk(componentsDir)) {
    if (
      !file.endsWith('.tsx') ||
      file.endsWith('.stories.tsx') ||
      file.endsWith('.test.tsx') ||
      file.endsWith('.spec.tsx')
    ) {
      continue;
    }

    const relativeFile = relative(uiDir, file);
    const source = readFileSync(file, 'utf8')
      .replace(/var\([^)]*\)/g, '')
      .replace(/(?:calc|min|max|clamp)\([^)]*\)/g, '')
      .replace(/\b(?:0|1)px\b/g, '');

    const checks = [
      { name: 'raw hex color', regex: /#[0-9a-fA-F]{3,8}\b/g },
      { name: 'raw color function', regex: /\b(?:rgba?|hsla?|oklch)\(/g },
      { name: 'raw pixel value', regex: /\b\d+(?:\.\d+)?px\b/g },
    ];

    for (const check of checks) {
      for (const match of source.matchAll(check.regex)) {
        problems.push(`${relativeFile}: ${check.name} "${match[0]}"`);
      }
    }
  }
}

if (problems.length > 0) {
  console.error('design:check failed');
  for (const problem of problems) console.error(`- ${problem}`);
  process.exit(1);
}

console.log('design:check ok');

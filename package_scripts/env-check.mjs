import { spawnSync } from 'node:child_process';

let failed = false;

function fail(message) {
  console.error(`нет: ${message}`);
  failed = true;
}

const nodeVersion = process.versions.node;
const [major, minor] = nodeVersion.split('.').map(Number);

if (major > 22 || (major === 22 && minor >= 12)) {
  console.log(`ok: Node ${nodeVersion} подходит`);
} else {
  fail(`нужен Node >=22.12, сейчас ${nodeVersion}`);
}

const git = spawnSync('git', ['--version'], { encoding: 'utf8' });

if (git.status === 0) {
  console.log(`ok: ${git.stdout.trim()}`);
} else {
  fail('git не найден');
}

if (failed) {
  process.exit(1);
}

console.log('Окружение в порядке.');

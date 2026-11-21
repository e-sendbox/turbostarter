import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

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

if (process.argv.includes('--require-browsers')) {
  const configured = process.env.PLAYWRIGHT_BROWSERS_PATH;

  if (configured === '0') {
    console.log('info: браузеры Playwright лежат в node_modules, проверка пропущена');
  } else {
    const base =
      configured ||
      (process.platform === 'win32'
        ? join(process.env.LOCALAPPDATA ?? homedir(), 'ms-playwright')
        : join(homedir(), '.cache', 'ms-playwright'));
    const found =
      existsSync(base) && readdirSync(base).some((entry) => entry.startsWith('chromium-'));

    if (found) {
      console.log(`ok: chromium найден в ${base}`);
    } else {
      fail('chromium не найден. Запусти: npm run browsers:install');
    }
  }
}

if (failed) {
  process.exit(1);
}

console.log('Окружение в порядке.');

import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const configured = process.env.PLAYWRIGHT_BROWSERS_PATH;
const local = configured === '0';
const base =
  configured && configured !== '0'
    ? configured
    : process.platform === 'win32'
      ? join(process.env.LOCALAPPDATA ?? homedir(), 'ms-playwright')
      : join(homedir(), '.cache', 'ms-playwright');

let found = false;

if (!local && existsSync(base)) {
  try {
    found = readdirSync(base).some((entry) => entry.startsWith('chromium-'));
  } catch {
    found = false;
  }
}

if (found) {
  console.log(`ok: chromium найден в ${base}`);
  process.exit(0);
}

const result = spawnSync('playwright', ['install', 'chromium'], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

if (result.status !== 0) {
  console.error('Стоп: не удалось установить Chromium.');
  process.exit(1);
}

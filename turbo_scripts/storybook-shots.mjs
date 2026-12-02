#!/usr/bin/env node
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { dirname, join, relative } from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright';

const here = dirname(fileURLToPath(import.meta.url));
const rootDir = join(here, '..');
const storybookDir = join(rootDir, 'apps', 'storybook');
const staticDir = join(storybookDir, 'storybook-static');
const outputDir = join(rootDir, 'prj_design', 'raw', 'refs', 'storybook');
const indexPath = join(staticDir, 'index.json');
const httpServer = join(rootDir, 'node_modules', '.bin', 'http-server');
const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
];

function slug(value) {
  return (
    String(value ?? '')
      .normalize('NFKD')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || 'story'
  );
}

async function freePort() {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      const port = typeof address === 'object' && address ? address.port : null;
      server.close(() => {
        if (port) resolve(port);
        else reject(new Error('failed to allocate port'));
      });
    });
  });
}

async function waitForServer(url, timeout = 15_000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(1000) });
      if (response.ok) return;
    } catch {
      // retry until timeout
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`server did not start: ${url}`);
}

async function startServer(port) {
  const child = spawn(httpServer, ['storybook-static', '-p', String(port), '-s'], {
    cwd: storybookDir,
    stdio: 'ignore',
  });
  try {
    await waitForServer(`http://127.0.0.1:${port}/`);
  } catch (error) {
    child.kill('SIGTERM');
    throw error;
  }
  return child;
}

function storiesFrom(index) {
  const entries = index?.entries;
  if (!entries || typeof entries !== 'object') return [];
  return Object.values(entries)
    .filter((entry) => entry && entry.type === 'story' && typeof entry.id === 'string')
    .map((entry) => ({
      id: entry.id,
      title: typeof entry.title === 'string' ? entry.title : '',
      name: typeof entry.name === 'string' ? entry.name : '',
    }))
    .sort((left, right) => left.id.localeCompare(right.id));
}

async function storyTarget(page) {
  const root = page.locator('#storybook-root');
  if ((await root.count()) === 0) return null;

  const child = page.locator('#storybook-root > *').first();
  const target = (await child.count()) > 0 ? child : root;
  const box = await target.boundingBox();
  return box && box.width > 0 && box.height > 0 ? target : root;
}

async function capture(page, baseUrl, story) {
  const files = {};
  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    const url = `${baseUrl}/iframe.html?id=${encodeURIComponent(story.id)}&viewMode=story`;
    await page.goto(url, { waitUntil: 'load', timeout: 30_000 });
    await page.waitForSelector('#storybook-root', { timeout: 15_000 });
    await page.waitForTimeout(250);

    const target = await storyTarget(page);
    const file = join(outputDir, `${slug(story.id)}-${viewport.name}.png`);
    if (target) {
      await target.screenshot({ path: file, animations: 'disabled' });
    } else {
      console.warn(`storybook-shots: ${story.id}: story root not found, using viewport`);
      await page.screenshot({ path: file, animations: 'disabled' });
    }
    files[viewport.name] = relative(rootDir, file);
  }
  return files;
}

async function main() {
  let index;
  try {
    index = JSON.parse(await readFile(indexPath, 'utf8'));
  } catch (error) {
    console.error(`storybook-shots: не удалось прочитать ${indexPath}: ${error.message}`);
    process.exitCode = 1;
    return;
  }

  const stories = storiesFrom(index);
  await mkdir(outputDir, { recursive: true });

  if (stories.length === 0) {
    const result = {
      counts: { stories: 0, completed: 0, failed: 0 },
      complete: false,
      stories: [],
    };
    await writeFile(join(outputDir, 'index.json'), `${JSON.stringify(result, null, 2)}\n`);
    console.warn('storybook-shots: stories not found');
    return;
  }

  const port = await freePort();
  const browser = await chromium.launch({ headless: true });
  const result = {
    counts: { stories: stories.length, completed: 0, failed: 0 },
    complete: false,
    stories: [],
  };
  let server;

  try {
    server = await startServer(port);
    const page = await browser.newPage();
    for (const story of stories) {
      try {
        const files = await capture(page, `http://127.0.0.1:${port}`, story);
        result.stories.push({ ...story, files, ok: true });
        result.counts.completed += 1;
      } catch (error) {
        result.stories.push({
          ...story,
          files: {},
          ok: false,
          error: String(error?.message ?? error),
        });
        result.counts.failed += 1;
        console.warn(`storybook-shots: ${story.id}: ${error.message}`);
      }
    }
  } finally {
    await browser.close();
    if (server) {
      server.kill('SIGTERM');
      await new Promise((resolve) => {
        const timer = setTimeout(resolve, 3000);
        server.once('exit', () => {
          clearTimeout(timer);
          resolve();
        });
      });
    }
  }

  result.complete = result.counts.failed === 0;
  await writeFile(join(outputDir, 'index.json'), `${JSON.stringify(result, null, 2)}\n`);
  console.log(
    `storybook-shots: ${result.counts.completed}/${result.counts.stories} stories captured`,
  );
}

main().catch((error) => {
  console.error(`storybook-shots: ${error.message}`);
  process.exitCode = 1;
});

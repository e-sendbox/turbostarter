import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtemp, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

import { runSiteAssets } from './site-assets.mjs';

const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

async function withServer(handler, run) {
  const server = createServer(handler);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    return await run(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

async function workspace(site) {
  const root = await mkdtemp(join(tmpdir(), 'site-assets-'));
  const siteDir = join(root, 'prj_design', 'raw', 'site');
  await mkdir(siteDir, { recursive: true });
  await writeFile(join(siteDir, 'site.json'), `${JSON.stringify(site, null, 2)}\n`);
  return root;
}

async function readJson(file) {
  return JSON.parse(await readFile(file, 'utf8'));
}

async function exists(file) {
  try {
    await stat(file);
    return true;
  } catch (error) {
    if (error?.code === 'ENOENT') return false;
    throw error;
  }
}

test('downloads duplicate URLs once and reuses localPath', async () => {
  await withServer(
    (request, response) => {
      if (request.url !== '/logo.png') {
        response.writeHead(404).end();
        return;
      }
      response.writeHead(200, { 'content-type': 'image/png' });
      response.end(png);
    },
    async (baseUrl) => {
      const root = await workspace({
        assets: [
          { id: 'logo-home', url: `${baseUrl}/logo.png`, type: 'image', pageIds: ['home'] },
          {
            id: 'logo-pricing',
            url: `${baseUrl}/logo.png`,
            type: 'image',
            pageIds: ['pricing'],
          },
        ],
      });

      try {
        const result = await runSiteAssets({ rootDir: root });
        assert.equal(result.counts.downloaded, 1);
        assert.equal(result.counts.reused, 1);
        assert.equal(result.assets.length, 2);
        assert.ok(result.assets.every((asset) => asset.ok));
        assert.equal(result.assets[0].localPath, result.assets[1].localPath);

        const output = await readJson(join(root, 'prj_design', 'raw', 'site', 'assets.json'));
        assert.equal(output.length, 2);
        assert.equal(output[0].bytes, png.length);
        assert.ok(await exists(join(root, output[0].localPath)));
      } finally {
        await rm(root, { recursive: true, force: true });
      }
    },
  );
});

test('writes empty assets.json for empty assets', async () => {
  const root = await workspace({ assets: [] });

  try {
    const result = await runSiteAssets({ rootDir: root });
    assert.equal(result.counts.total, 0);
    assert.deepEqual(await readJson(join(root, 'prj_design', 'raw', 'site', 'assets.json')), []);
    assert.ok(await exists(join(root, 'prj_design', 'raw', 'assets')));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('rejects unsupported asset types without touching raw/assets', async () => {
  const root = await workspace({
    assets: [
      {
        id: 'movie',
        url: 'http://127.0.0.1:1/movie.mp4',
        type: 'video',
        pageIds: ['home'],
      },
    ],
  });

  try {
    await assert.rejects(() => runSiteAssets({ rootDir: root }), /1 assets failed/);
    assert.equal(await exists(join(root, 'prj_design', 'raw', 'assets')), false);
    assert.equal(await exists(join(root, 'prj_design', 'raw', 'site', 'assets.json')), false);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('keeps previous raw/assets when a download fails', async () => {
  const root = await workspace({
    assets: [
      {
        id: 'broken',
        url: 'http://127.0.0.1:1/broken.png',
        type: 'image',
        pageIds: ['home'],
      },
    ],
  });
  const target = join(root, 'prj_design', 'raw', 'assets');
  await mkdir(target, { recursive: true });
  await writeFile(join(target, 'previous.txt'), 'previous');

  try {
    await assert.rejects(() => runSiteAssets({ rootDir: root }), /1 assets failed/);
    assert.equal(await readFile(join(target, 'previous.txt'), 'utf8'), 'previous');
    assert.equal(await exists(join(root, 'prj_design', 'raw', 'site', 'assets.json')), false);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('rejects a missing or malformed site.json', async () => {
  const root = await mkdtemp(join(tmpdir(), 'site-assets-'));
  try {
    await assert.rejects(() => runSiteAssets({ rootDir: root }), /site\.json/);

    const siteDir = join(root, 'prj_design', 'raw', 'site');
    await mkdir(dirname(join(siteDir, 'site.json')), { recursive: true });
    await writeFile(join(siteDir, 'site.json'), '{"assets":{}}\n');
    await assert.rejects(() => runSiteAssets({ rootDir: root }), /assets/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

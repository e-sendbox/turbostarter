#!/usr/bin/env node
import { createHash, randomUUID } from 'node:crypto';
import { lstat, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const rootDir = join(here, '..');
const maxAssetBytes = 25 * 1024 * 1024;
const allowedTypes = new Set(['image', 'font', 'icon']);
const extensionByType = {
  'application/font-woff': 'woff',
  'application/font-woff2': 'woff2',
  'application/pdf': 'pdf',
  'application/vnd.ms-fontobject': 'eot',
  'application/x-font-ttf': 'ttf',
  'application/x-font-woff': 'woff',
  'font/otf': 'otf',
  'font/ttf': 'ttf',
  'font/woff': 'woff',
  'font/woff2': 'woff2',
  'image/avif': 'avif',
  'image/gif': 'gif',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/svg+xml': 'svg',
  'image/webp': 'webp',
};

function slug(value) {
  return (
    String(value ?? '')
      .normalize('NFKD')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'asset'
  );
}

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function extensionFrom(contentType, url) {
  const type = String(contentType ?? '')
    .split(';')[0]
    .trim()
    .toLowerCase();
  if (extensionByType[type]) return extensionByType[type];

  try {
    const extension = extname(new URL(url).pathname).slice(1).toLowerCase();
    return /^[a-z0-9]{1,5}$/.test(extension) ? extension : 'bin';
  } catch {
    return 'bin';
  }
}

function isAllowedContentType(contentType) {
  const type = String(contentType ?? '')
    .split(';')[0]
    .trim()
    .toLowerCase();
  if (!type) return true;
  if (type.startsWith('image/') || type.startsWith('font/')) return true;
  return (
    type === 'application/font-woff' ||
    type === 'application/font-woff2' ||
    type === 'application/x-font-ttf' ||
    type === 'application/x-font-woff' ||
    type === 'application/vnd.ms-fontobject' ||
    type === 'application/octet-stream'
  );
}

function urlNameFor(url) {
  try {
    return decodeURIComponent(new URL(url).pathname.split('/').pop() ?? '');
  } catch {
    return '';
  }
}

function fileNameFor(asset, url, hash) {
  const localName = typeof asset.localName === 'string' ? asset.localName : '';
  const stem = (localName || urlNameFor(url) || 'asset').replace(/\.[^.]+$/, '');
  return `${slug(basename(stem))}-${hash}`;
}

async function readJson(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    error.file = file;
    throw error;
  }
}

async function pathExists(file) {
  try {
    await lstat(file);
    return true;
  } catch (error) {
    if (error?.code === 'ENOENT') return false;
    throw error;
  }
}

async function writeJsonAtomic(file, value) {
  await mkdir(dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`);
  await rename(temporary, file);
}

async function downloadTo(url, directory, baseName) {
  const response = await fetch(url, {
    redirect: 'follow',
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);

  const contentType = response.headers.get('content-type') ?? '';
  if (!isAllowedContentType(contentType)) {
    throw new Error(`unsupported content-type: ${contentType || 'unknown'}`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length === 0) throw new Error('empty response');
  if (buffer.length > maxAssetBytes) throw new Error(`too large: ${buffer.length} bytes`);

  const extension = extensionFrom(contentType, url);
  const filePath = join(directory, `${baseName}.${extension}`);
  await writeFile(filePath, buffer);
  return { filePath, bytes: buffer.length, contentType: contentType || null };
}

async function publishDirectory(staging, target, backup) {
  let backedUp = false;

  if (await pathExists(target)) {
    await mkdir(dirname(backup), { recursive: true });
    await rename(target, backup);
    backedUp = true;
  }

  try {
    await rename(staging, target);
  } catch (error) {
    if (backedUp && !(await pathExists(target))) {
      await rename(backup, target);
    }
    throw error;
  }

  if (backedUp) await rm(backup, { recursive: true, force: true });
}

function assetRecord(asset) {
  if (!asset || typeof asset !== 'object') {
    return { ok: false, error: 'invalid asset entry' };
  }

  return {
    ...asset,
    ok: false,
    localPath: null,
    bytes: 0,
  };
}

export async function runSiteAssets(options = {}) {
  const baseDir = options.rootDir ?? rootDir;
  const siteFile = options.siteFile ?? join(baseDir, 'prj_design', 'raw', 'site', 'site.json');
  const outputFile =
    options.outputFile ?? join(baseDir, 'prj_design', 'raw', 'site', 'assets.json');
  const targetDir = options.targetDir ?? join(baseDir, 'prj_design', 'raw', 'assets');
  const stagingRoot = options.stagingRoot ?? join(baseDir, 'prj_design', 'raw', '.staging');
  const backupRoot = options.backupRoot ?? join(baseDir, 'prj_design', 'raw', '.backup');

  const site = await readJson(siteFile);
  if (!site || typeof site !== 'object' || Array.isArray(site)) {
    throw new Error(`${siteFile}: ожидается объект`);
  }
  if (site.assets !== undefined && !Array.isArray(site.assets)) {
    throw new Error(`${siteFile}.assets: ожидается массив`);
  }

  const assets = site.assets ?? [];
  const runId = `${Date.now()}-${randomUUID().slice(0, 8)}`;
  const stagingDir = join(stagingRoot, runId);
  const stagingAssets = join(stagingDir, 'assets');
  const backupDir = join(backupRoot, runId);

  await mkdir(stagingAssets, { recursive: true });

  const result = [];
  const downloaded = new Map();
  const counts = { total: assets.length, downloaded: 0, reused: 0, failed: 0 };

  try {
    for (const asset of assets) {
      const record = assetRecord(asset);
      const url = typeof record.url === 'string' ? record.url : '';
      const type = typeof record.type === 'string' ? record.type.toLowerCase() : '';

      if (!url || !isHttpUrl(url)) {
        record.error = 'unsupported url';
        counts.failed += 1;
        result.push(record);
        continue;
      }

      if (type && !allowedTypes.has(type)) {
        record.error = `unsupported type: ${type}`;
        counts.failed += 1;
        result.push(record);
        continue;
      }

      const known = downloaded.get(url);
      if (known) {
        record.ok = true;
        record.localPath = known.localPath;
        record.bytes = known.bytes;
        record.contentType = known.contentType;
        counts.reused += 1;
        result.push(record);
        continue;
      }

      try {
        const hash = createHash('sha1').update(url).digest('hex').slice(0, 10);
        const baseName = fileNameFor(record, url, hash);
        const description = await downloadTo(url, stagingAssets, baseName);
        const fileName = basename(description.filePath);
        const targetPath = join(targetDir, fileName);
        const localPath = relative(baseDir, targetPath);

        record.ok = true;
        record.localPath = localPath;
        record.bytes = description.bytes;
        record.contentType = description.contentType;
        downloaded.set(url, {
          localPath,
          bytes: description.bytes,
          contentType: description.contentType,
        });
        counts.downloaded += 1;
        result.push(record);
      } catch (error) {
        record.error = String(error?.message ?? error);
        counts.failed += 1;
        result.push(record);
      }
    }

    if (counts.failed > 0) {
      throw new Error(`${counts.failed} assets failed`);
    }

    await publishDirectory(stagingAssets, targetDir, backupDir);
    await writeJsonAtomic(outputFile, result);
    await rm(stagingDir, { recursive: true, force: true });

    return { assets: result, counts };
  } catch (error) {
    await rm(stagingDir, { recursive: true, force: true });
    throw error;
  }
}

export async function main(options = {}) {
  try {
    const result = await runSiteAssets(options);
    console.log(
      `site-assets: ${result.counts.downloaded} downloaded, ${result.counts.reused} reused, ${result.counts.failed} failed`,
    );
  } catch (error) {
    console.error(`site-assets: ${error.message}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main();
}

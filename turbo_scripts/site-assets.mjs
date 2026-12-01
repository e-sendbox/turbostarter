#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { basename, dirname, extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const rootDir = join(here, '..');
const rawDir = join(rootDir, 'prj_design', 'raw');
const siteDir = join(rawDir, 'site');
const assetsFile = join(siteDir, 'assets.json');
const summaryFile = join(siteDir, 'summary.json');
const targetDir = join(rawDir, 'assets');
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

function fileNameFor(asset, url, extension, hash) {
  const localName = typeof asset.localName === 'string' ? asset.localName : '';
  const stem = (localName || urlNameFor(url) || 'asset').replace(/\.[^.]+$/, '');
  return `${slug(basename(stem))}-${hash}.${extension}`;
}

async function readJson(file) {
  return JSON.parse(await readFile(file, 'utf8'));
}

async function fileSize(file) {
  try {
    const info = await stat(file);
    return info.isFile() ? info.size : 0;
  } catch {
    return 0;
  }
}

async function updateSummary(result) {
  let summary;
  try {
    summary = await readJson(summaryFile);
  } catch {
    summary = {};
  }
  summary.assets = result;
  await writeFile(summaryFile, `${JSON.stringify(summary, null, 2)}\n`);
}

async function main() {
  let assets;
  try {
    assets = await readJson(assetsFile);
  } catch (error) {
    console.error(`site-assets: не удалось прочитать ${assetsFile}: ${error.message}`);
    process.exitCode = 1;
    return;
  }

  if (!Array.isArray(assets)) {
    console.error(`site-assets: ${assetsFile} должен содержать массив.`);
    process.exitCode = 1;
    return;
  }

  await mkdir(targetDir, { recursive: true });

  const warnings = [];
  const counts = { total: assets.length, downloaded: 0, existing: 0, skipped: 0, failed: 0 };
  const seen = new Set();
  let bytes = 0;

  for (const asset of assets) {
    if (!asset || typeof asset !== 'object') {
      counts.failed += 1;
      warnings.push('asset: invalid entry');
      continue;
    }

    const url = typeof asset.url === 'string' ? asset.url : '';
    const type = typeof asset.type === 'string' ? asset.type.toLowerCase() : '';

    if (!isHttpUrl(url)) {
      asset.ok = false;
      asset.error = 'unsupported url';
      counts.failed += 1;
      warnings.push(`asset ${asset.id ?? url}: unsupported url`);
      continue;
    }

    if (seen.has(url)) {
      asset.ok = true;
      asset.skipped = 'duplicate url';
      counts.skipped += 1;
      continue;
    }
    seen.add(url);

    if (type && !allowedTypes.has(type)) {
      asset.ok = true;
      asset.skipped = `unsupported type: ${type}`;
      counts.skipped += 1;
      continue;
    }

    if (asset.ok === true && typeof asset.localPath === 'string') {
      const existing = join(rootDir, asset.localPath);
      const size = await fileSize(existing);
      if (size > 0) {
        asset.bytes = size;
        asset.localPath = relative(rootDir, existing);
        counts.existing += 1;
        continue;
      }
    }

    try {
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

      const hash = createHash('sha1').update(url).digest('hex').slice(0, 10);
      const extension = extensionFrom(contentType, url);
      const filePath = join(targetDir, fileNameFor(asset, url, extension, hash));

      await writeFile(filePath, buffer);
      asset.ok = true;
      asset.localPath = relative(rootDir, filePath);
      asset.bytes = buffer.length;
      asset.contentType = contentType || null;
      delete asset.error;
      delete asset.skipped;
      counts.downloaded += 1;
      bytes += buffer.length;
    } catch (error) {
      asset.ok = false;
      asset.error = String(error?.message ?? error);
      counts.failed += 1;
      warnings.push(`asset ${asset.id ?? url}: ${asset.error}`);
    }
  }

  const result = {
    counts,
    bytes,
    complete: counts.failed === 0,
    warnings,
  };

  await writeFile(assetsFile, `${JSON.stringify(assets, null, 2)}\n`);
  await updateSummary(result);
  console.log(
    `site-assets: ${counts.downloaded} downloaded, ${counts.existing} existing, ${counts.skipped} skipped, ${counts.failed} failed`,
  );
}

main().catch((error) => {
  console.error(`site-assets: ${error.message}`);
  process.exitCode = 1;
});

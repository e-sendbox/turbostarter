#!/usr/bin/env node
/**
 * Figma REST -> prj_design/raw.
 *
 * GET /v1/files/:key                 -> raw/figma.json (tree, components, styles refs)
 * GET /v1/files/:key/styles          -> raw/styles.json (style metadata)
 * GET /v1/files/:key/nodes?ids=...   -> raw/styles-nodes.json (style values)
 * GET /v1/files/:key/images          -> raw/image-fills.json -> raw/assets/
 * GET /v1/images/:key?ids=...        -> raw/exports.json + raw/assets/
 * GET /v1/images/:key?ids=...        -> raw/refs/ (frames + components)
 * GET /v1/files/:key/variables/local -> raw/variables.json (optional, Enterprise)
 *
 * The task only downloads raw data. Inventory and plans are built on the next
 * steps. A 429 is a Figma plan limit: stop the stage and report it; do not retry.
 */
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import * as Figma from 'figma-api';

const here = dirname(fileURLToPath(import.meta.url));
const rootDir = join(here, '..');
const rawDir = join(rootDir, 'prj_design', 'raw');
const assetsDir = join(rawDir, 'assets');
const refsDir = join(rawDir, 'refs');
const refsFramesDir = join(refsDir, 'frames');
const refsComponentsDir = join(refsDir, 'components');

const token = process.env.FIGMA_TOKEN;
const target = process.argv[2] ?? process.env.FIGMA_FILE_KEY;
const targetNode = process.argv[3] ?? process.env.FIGMA_NODE_ID;

if (!token) {
  console.error('FIGMA_TOKEN не задан в окружении.');
  process.exit(1);
}
if (!target) {
  console.error('FIGMA_FILE_KEY не задан (env FIGMA_FILE_KEY или первый аргумент).');
  process.exit(1);
}

const { fileKey, nodeId: urlNodeId } = parseTarget(target);
const requestedNodeId = targetNode ?? urlNodeId;
const api = new Figma.Api({ personalAccessToken: token });

let requests = 0;
const warnings = [];
const summary = {
  fileKey,
  startNodeId: requestedNodeId ?? null,
  startedAt: new Date().toISOString(),
  name: null,
  lastModified: null,
  pages: [],
  counts: {},
  refs: {
    dir: 'prj_design/raw/refs',
    items: [],
    counts: {},
    bytes: 0,
    complete: false,
  },
  warnings,
  requests: 0,
};

function parseTarget(input) {
  const match = String(input).match(/figma\.com\/(?:file|design|board|proto)\/([A-Za-z0-9]+)/);
  const fileKey = match ? match[1] : String(input);
  const nodeMatch = String(input).match(/[?&]node-id=([^&]+)/);
  const nodeId = nodeMatch ? decodeURIComponent(nodeMatch[1]).replace(/-/g, ':') : undefined;
  return { fileKey, nodeId };
}

function is429(error) {
  return (
    error?.error?.response?.status === 429 ||
    error?.response?.status === 429 ||
    /\b429\b/.test(String(error?.message ?? ''))
  );
}

function describeError(error) {
  const status = error?.error?.response?.status ?? error?.response?.status;
  const data = error?.error?.response?.data ?? error?.response?.data;
  const body = data ? (typeof data === 'string' ? data : JSON.stringify(data)) : error?.message;
  return { status, body: String(body ?? error).slice(0, 1000) };
}

async function call(label, fn) {
  requests += 1;
  try {
    return await fn();
  } catch (error) {
    if (is429(error)) throw error;
    error.message = `${label}: ${error.message}`;
    throw error;
  }
}

async function optional(label, fn) {
  requests += 1;
  try {
    return await fn();
  } catch (error) {
    if (is429(error)) throw error;
    const { status, body } = describeError(error);
    warnings.push(`${label}: ${status ? `${status} ` : ''}${body}`);
    console.warn(`${label}: ${status ? `${status} ` : ''}${body}`);
    return null;
  }
}

function slug(value) {
  return (
    String(value ?? '')
      .normalize('NFKD')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'node'
  );
}

function assetName(name, id) {
  return `${slug(name)}-${String(id).replace(/[^\w]+/g, '-')}`;
}

function extFrom(contentType, fallback = 'bin') {
  const map = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/gif': 'gif',
    'image/webp': 'webp',
    'image/avif': 'avif',
    'image/svg+xml': 'svg',
    'application/pdf': 'pdf',
  };
  return (
    map[
      String(contentType ?? '')
        .split(';')[0]
        .trim()
    ] ?? fallback
  );
}

async function downloadTo(url, filePath) {
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — ${url}`);
  const buffer = Buffer.from(await res.arrayBuffer());
  await writeFile(filePath, buffer);
  return { filePath, bytes: buffer.length };
}

async function downloadAs(url, dir, baseName, fallbackExt = 'bin') {
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — ${url}`);
  const buffer = Buffer.from(await res.arrayBuffer());
  const filePath = join(
    dir,
    `${baseName}.${extFrom(res.headers.get('content-type'), fallbackExt)}`,
  );
  await writeFile(filePath, buffer);
  return { filePath, bytes: buffer.length };
}

function walk(node, visit) {
  visit(node);
  for (const child of node.children ?? []) walk(child, visit);
}

function firstFrameId(file) {
  for (const page of file.document?.children ?? []) {
    for (const node of page.children ?? []) {
      if (node.type === 'FRAME') return node.id;
    }
  }
  return null;
}

function collectReferenceNodes(file) {
  const refs = new Map();
  const add = (item) => {
    if (!item.nodeId || refs.has(item.nodeId)) return;
    refs.set(item.nodeId, { format: 'png', ...item });
  };

  for (const page of file.document?.children ?? []) {
    for (const node of page.children ?? []) {
      if (node.type !== 'FRAME' && node.type !== 'SECTION') continue;
      add({
        nodeId: node.id,
        name: node.name,
        type: 'frame',
        scale: 1,
        pageId: page.id,
        pageName: page.name,
      });
    }
  }

  for (const [nodeId, set] of Object.entries(file.componentSets ?? {})) {
    add({
      nodeId: set.node_id ?? nodeId,
      name: set.name ?? nodeId,
      type: 'component-set',
      scale: 2,
    });
  }

  for (const [nodeId, component] of Object.entries(file.components ?? {})) {
    add({
      nodeId: component.node_id ?? nodeId,
      name: component.name ?? nodeId,
      type: 'component',
      scale: 2,
      componentSetId: component.componentSetId ?? null,
    });
  }

  return [...refs.values()];
}

async function downloadReferences(refs) {
  const counts = {
    frames: 0,
    componentSets: 0,
    components: 0,
    total: refs.length,
    downloaded: 0,
  };
  let bytes = 0;

  if (refs.length === 0) {
    warnings.push('refs: no frames or components found');
  }

  const groups = new Map();
  for (const item of refs) {
    if (!groups.has(item.scale)) groups.set(item.scale, []);
    groups.get(item.scale).push(item);
  }

  for (const [scale, items] of groups) {
    for (let index = 0; index < items.length; index += 50) {
      const chunk = items.slice(index, index + 50);
      const response = await optional(`refs ${scale}x`, () =>
        api.getImages(
          { file_key: fileKey },
          {
            ids: chunk.map((item) => item.nodeId).join(','),
            format: 'png',
            scale,
          },
        ),
      );

      if (!response) {
        for (const item of chunk) item.ok = false;
        continue;
      }

      const images = response.images ?? {};
      for (const item of chunk) {
        const url = images[item.nodeId];
        if (!url) {
          item.ok = false;
          warnings.push(`refs ${scale}x: no url for ${item.nodeId} (${item.name})`);
          continue;
        }

        const elementDir = item.type === 'frame' ? refsFramesDir : refsComponentsDir;
        const filePath = join(elementDir, `${assetName(item.name, item.nodeId)}.png`);

        try {
          const result = await downloadTo(url, filePath);
          item.file = relative(rootDir, filePath);
          item.bytes = result.bytes;
          item.ok = true;
          bytes += result.bytes;
          counts.downloaded += 1;
        } catch (error) {
          if (is429(error)) throw error;
          item.ok = false;
          warnings.push(`refs ${scale}x ${item.nodeId}: ${error.message}`);
        }
      }
    }
  }

  for (const item of refs) {
    if (item.type === 'frame') counts.frames += 1;
    else if (item.type === 'component-set') counts.componentSets += 1;
    else counts.components += 1;
    if (item.ok === undefined) item.ok = false;
  }

  summary.refs = {
    dir: 'prj_design/raw/refs',
    items: refs,
    counts,
    bytes,
    complete: refs.length > 0 && refs.every((item) => item.ok === true),
  };

  console.log(`refs: ${counts.downloaded}/${counts.total} downloaded`);
}

function collectExportNodes(file) {
  const nodes = [];
  for (const page of file.document?.children ?? []) {
    walk(page, (node) => {
      const settings = Array.isArray(node.exportSettings) ? node.exportSettings : [];
      if (settings.length === 0) return;
      const setting = settings[0];
      nodes.push({
        id: node.id,
        name: node.name,
        type: node.type,
        format: String(setting.format ?? 'PNG').toLowerCase(),
        suffix: setting.suffix ?? '',
        constraint: setting.constraint ?? null,
      });
    });
  }
  return nodes;
}

function buildNodeIndex(file) {
  const nodes = [];

  for (const page of file.document?.children ?? []) {
    walk(page, (node) => {
      nodes.push({
        id: node.id,
        type: node.type,
        name: node.name,
        pageId: page.id,
        pageName: page.name,
        componentId: node.componentId ?? null,
        componentSetId: node.componentSetId ?? null,
        variantProperties: node.variantProperties ?? null,
        componentPropertyDefinitions: node.componentPropertyDefinitions ?? null,
        interactions: node.interactions ?? null,
        transitionDuration: node.transitionDuration ?? null,
        transitionEasing: node.transitionEasing ?? null,
        exportSettings: node.exportSettings ?? null,
        boundVariables: node.boundVariables ?? null,
      });
    });
  }

  return nodes;
}

async function writeJson(name, value) {
  await writeFile(join(rawDir, name), JSON.stringify(value, null, 2));
}

async function main() {
  await mkdir(rawDir, { recursive: true });
  const file = await call('files', () => api.getFile({ file_key: fileKey }));

  await rm(assetsDir, { recursive: true, force: true });
  await rm(refsDir, { recursive: true, force: true });
  await mkdir(refsFramesDir, { recursive: true });
  await mkdir(refsComponentsDir, { recursive: true });
  await Promise.all(
    [
      'figma.json',
      'node-index.json',
      'styles.json',
      'styles-nodes.json',
      'image-fills.json',
      'exports.json',
      'variables.json',
      'fetch-summary.json',
    ].map((name) => rm(join(rawDir, name), { force: true })),
  );

  await writeJson('figma.json', file);

  summary.name = file.name ?? null;
  summary.lastModified = file.lastModified ?? null;
  summary.pages = (file.document?.children ?? []).map((page) => ({ id: page.id, name: page.name }));
  summary.counts = {
    pages: summary.pages.length,
    components: Object.keys(file.components ?? {}).length,
    componentSets: Object.keys(file.componentSets ?? {}).length,
    styles: Object.keys(file.styles ?? {}).length,
  };
  console.log(
    `figma.json: «${summary.name}», pages=${summary.pages.length}, components=${summary.counts.components}, sets=${summary.counts.componentSets}`,
  );

  const nodeIndex = buildNodeIndex(file);
  await writeJson('node-index.json', nodeIndex);
  summary.counts.nodes = nodeIndex.length;
  console.log(`node-index.json: ${nodeIndex.length} nodes`);

  await downloadReferences(collectReferenceNodes(file));

  const styles = await optional('styles', () => api.getFileStyles({ file_key: fileKey }));
  if (styles) {
    await writeJson('styles.json', styles);
    const styleNodes = styles.meta?.styles ?? [];
    const styleNodeIds = [...new Set(styleNodes.map((style) => style.node_id).filter(Boolean))];
    const nodes = {};

    for (let index = 0; index < styleNodeIds.length; index += 100) {
      const chunk = styleNodeIds.slice(index, index + 100);
      const response = await call('style nodes', () =>
        api.getFileNodes({ file_key: fileKey }, { ids: chunk.join(',') }),
      );
      Object.assign(nodes, response.nodes ?? {});
    }

    await writeJson('styles-nodes.json', { styles: styleNodes, nodes });
    summary.counts.styleNodes = styleNodeIds.length;
    console.log(`styles.json: ${styleNodes.length} styles, ${styleNodeIds.length} nodes`);
  }

  const imageFills = await optional('image-fills', () => api.getImageFills({ file_key: fileKey }));
  if (imageFills) {
    await writeJson('image-fills.json', imageFills);
    const images = imageFills.meta?.images ?? imageFills.images ?? {};
    let downloaded = 0;

    for (const [ref, url] of Object.entries(images)) {
      if (!url) continue;
      try {
        const { bytes } = await downloadAs(url, assetsDir, slug(ref));
        downloaded += 1;
        summary.counts.imageFillBytes = (summary.counts.imageFillBytes ?? 0) + bytes;
      } catch (error) {
        if (is429(error)) throw error;
        warnings.push(`image ${ref}: ${error.message}`);
      }
    }

    summary.counts.imageFills = Object.keys(images).length;
    summary.counts.imageFillsDownloaded = downloaded;
    console.log(`image-fills: ${downloaded}/${Object.keys(images).length} downloaded`);
  }

  const exportNodes = collectExportNodes(file);
  await writeJson('exports.json', exportNodes);
  let exportedFiles = 0;

  const groups = new Map();
  for (const item of exportNodes) {
    if (!groups.has(item.format)) groups.set(item.format, []);
    groups.get(item.format).push(item);
  }

  for (const [format, items] of groups) {
    for (let index = 0; index < items.length; index += 50) {
      const chunk = items.slice(index, index + 50);
      const params = {
        ids: chunk.map((item) => item.id).join(','),
        format,
        svg_outline_text: false,
      };
      if (format !== 'svg' && format !== 'pdf') params.scale = 2;

      const response = await call(`exports ${format}`, () =>
        api.getImages({ file_key: fileKey }, params),
      );
      const images = response.images ?? {};

      for (const item of chunk) {
        const url = images[item.id];
        if (!url) {
          warnings.push(`export ${format}: no url for ${item.id} (${item.name})`);
          continue;
        }
        try {
          await downloadAs(url, assetsDir, assetName(item.name, item.id), format);
          exportedFiles += 1;
        } catch (error) {
          if (is429(error)) throw error;
          warnings.push(`export ${item.id}: ${error.message}`);
        }
      }
    }
  }

  summary.counts.exportNodes = exportNodes.length;
  summary.counts.exportedFiles = exportedFiles;
  console.log(`exports: ${exportedFiles}/${exportNodes.length} files`);

  if (process.env.FIGMA_FETCH_VARIABLES === '1') {
    const variables = await optional('variables', () =>
      api.getLocalVariables({ file_key: fileKey }),
    );
    if (variables) {
      await writeJson('variables.json', variables);
      summary.counts.variables = Object.keys(variables.meta?.variables ?? {}).length;
      console.log(`variables: ${summary.counts.variables}`);
    }
  }

  summary.startNodeId = requestedNodeId ?? firstFrameId(file) ?? null;

  summary.requests = requests;
  summary.finishedAt = new Date().toISOString();
  await writeJson('fetch-summary.json', summary);
  console.log(`готово: requests=${requests}, warnings=${warnings.length}`);
}

main().catch((error) => {
  if (is429(error)) {
    console.error(
      'Figma 429: лимит тарифа. Задача остановлена. Увеличь лимит или повтори позже, без автоматического retry.',
    );
    process.exit(2);
  }

  const { status, body } = describeError(error);
  console.error(status ? `Figma ${status}: ${body}` : body);
  process.exit(1);
});

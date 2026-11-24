#!/usr/bin/env node
/**
 * Загрузка дизайна из Figma REST API в prj_design/raw.
 *
 * Запуск: через turbo task //#figma:fetch или человеком:
 *   FIGMA_TOKEN=... FIGMA_FILE_KEY=... node turbo_scripts/figma-fetch.mjs
 *   FIGMA_TOKEN=... node turbo_scripts/figma-fetch.mjs <fileKey> [startNodeId]
 *
 * Результат:
 *   prj_design/raw/figma.json        — полное дерево (nodes, styles refs, interactions, transition*)
 *   prj_design/raw/styles.json       — значения paint/text/effect-стилей по node_id
 *   prj_design/raw/image-fills.json  — imageRef -> URL (14 дней)
 *   prj_design/raw/exports.json      — узлы с exportSettings
 *   prj_design/raw/assets/           — image fills и экспорты узлов (svg/png/...)
 *   prj_design/raw/assets/frames/    — превью стартового фрейма (png)
 *   prj_design/raw/fetch-summary.json
 *
 * После выполнения dev-агент продолжает этап 01a с шага 4.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const rawDir = join(here, '..', 'prj_design', 'raw');
const assetsDir = join(rawDir, 'assets');
const framesDir = join(assetsDir, 'frames');

const token = process.env.FIGMA_TOKEN;
const fileKey = process.argv[2] ?? process.env.FIGMA_FILE_KEY;
const startNodeId = process.argv[3] ?? process.env.FIGMA_NODE_ID ?? '559:26';

if (!token) {
  console.error('FIGMA_TOKEN не задан в окружении.');
  process.exit(1);
}
if (!fileKey) {
  console.error('FIGMA_FILE_KEY не задан (env FIGMA_FILE_KEY или первый аргумент).');
  process.exit(1);
}

const API = 'https://api.figma.com/v1';
const headers = { 'X-Figma-Token': token };
let requests = 0;

async function request(path, { raw = false } = {}) {
  const url = path.startsWith('http') ? path : `${API}${path}`;
  const res = await fetch(url, {
    signal: AbortSignal.timeout(30_000),
    ...(url.startsWith(API) ? { headers } : {}),
  });
  requests += 1;
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`${res.status} ${res.statusText} — ${url}\n${body.slice(0, 500)}`);
  }
  return raw ? res : res.json();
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
    'image/svg+xml': 'svg',
    'application/pdf': 'pdf',
  };
  return map[String(contentType ?? '').split(';')[0].trim()] ?? fallback;
}

async function downloadTo(url, filePath) {
  const res = await request(url, { raw: true });
  const buffer = Buffer.from(await res.arrayBuffer());
  await writeFile(filePath, buffer);
  return { filePath, bytes: buffer.length };
}

async function downloadAs(url, dir, baseName, fallbackExt = 'bin') {
  const res = await request(url, { raw: true });
  const buffer = Buffer.from(await res.arrayBuffer());
  const filePath = join(dir, `${baseName}.${extFrom(res.headers.get('content-type'), fallbackExt)}`);
  await writeFile(filePath, buffer);
  return { filePath, bytes: buffer.length };
}

function walk(node, visit) {
  visit(node);
  for (const child of node.children ?? []) walk(child, visit);
}

await mkdir(assetsDir, { recursive: true });
await mkdir(framesDir, { recursive: true });

const summary = {
  fileKey,
  startNodeId,
  startedAt: new Date().toISOString(),
  name: null,
  lastModified: null,
  pages: [],
  counts: {},
  warnings: [],
};

// 1. Полное дерево: nodes, components, componentSets, styles refs, interactions/transition*.
{
  const file = await request(`/files/${fileKey}`);
  await writeFile(join(rawDir, 'figma.json'), JSON.stringify(file, null, 2));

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
}

// 2. Значения стилей: у /files/:key/styles есть node_id, значения читаем через /nodes.
{
  try {
    const stylesResponse = await request(`/files/${fileKey}/styles`);
    const styles = stylesResponse.meta?.styles ?? [];
    const ids = [...new Set(styles.map((style) => style.node_id).filter(Boolean))];
    const nodes = {};

    for (let index = 0; index < ids.length; index += 100) {
      const chunk = ids.slice(index, index + 100);
      const response = await request(
        `/files/${fileKey}/nodes?ids=${encodeURIComponent(chunk.join(','))}`,
      );
      Object.assign(nodes, response.nodes ?? {});
    }

    await writeFile(join(rawDir, 'styles.json'), JSON.stringify({ styles, nodes }, null, 2));
    summary.counts.styleNodes = ids.length;
    console.log(`styles.json: ${styles.length} styles, ${ids.length} nodes`);
  } catch (error) {
    summary.warnings.push(`styles: ${error.message}`);
    console.warn(`styles: ${error.message}`);
  }
}

// 3. Image fills: карта imageRef -> URL и локальные файлы.
{
  try {
    const response = await request(`/files/${fileKey}/images`);
    const images = response.meta?.images ?? {};
    await writeFile(join(rawDir, 'image-fills.json'), JSON.stringify(images, null, 2));

    let downloaded = 0;
    for (const [ref, url] of Object.entries(images)) {
      if (!url) continue;
      try {
        const { bytes } = await downloadAs(url, assetsDir, slug(ref));
        downloaded += 1;
        summary.counts.imageFillBytes = (summary.counts.imageFillBytes ?? 0) + bytes;
      } catch (error) {
        summary.warnings.push(`image ${ref}: ${error.message}`);
      }
    }
    summary.counts.imageFills = Object.keys(images).length;
    summary.counts.imageFillsDownloaded = downloaded;
    console.log(`image-fills: ${downloaded}/${Object.keys(images).length} downloaded`);
  } catch (error) {
    summary.warnings.push(`image-fills: ${error.message}`);
    console.warn(`image-fills: ${error.message}`);
  }
}

// 4. Экспорт узлов, у которых заданы exportSettings (иконки, иллюстрации, логотипы и т.п.).
{
  try {
    const file = JSON.parse(await readFile(join(rawDir, 'figma.json'), 'utf8'));
    const exportNodes = [];

    for (const page of file.document?.children ?? []) {
      walk(page, (node) => {
        const settings = Array.isArray(node.exportSettings) ? node.exportSettings : [];
        if (settings.length === 0) return;
        const setting = settings[0];
        exportNodes.push({
          id: node.id,
          name: node.name,
          type: node.type,
          format: String(setting.format ?? 'PNG').toLowerCase(),
          suffix: setting.suffix ?? '',
          constraint: setting.constraint ?? null,
        });
      });
    }

    await writeFile(join(rawDir, 'exports.json'), JSON.stringify(exportNodes, null, 2));

    const groups = new Map();
    for (const item of exportNodes) {
      if (!groups.has(item.format)) groups.set(item.format, []);
      groups.get(item.format).push(item);
    }

    let downloaded = 0;
    for (const [format, items] of groups) {
      for (let index = 0; index < items.length; index += 50) {
        const chunk = items.slice(index, index + 50);
        const params = new URLSearchParams({
          ids: chunk.map((item) => item.id).join(','),
          format,
          svg_outline_text: 'false',
        });
        if (format !== 'svg' && format !== 'pdf') params.set('scale', '2');

        let response;
        try {
          response = await request(`/images/${fileKey}?${params}`);
        } catch (error) {
          summary.warnings.push(`export ${format}: ${error.message}`);
          continue;
        }

        for (const item of chunk) {
          const url = response.images?.[item.id];
          if (!url) {
            summary.warnings.push(`export ${format}: no url for ${item.id} (${item.name})`);
            continue;
          }
          try {
            await downloadAs(url, assetsDir, assetName(item.name, item.id), format);
            downloaded += 1;
          } catch (error) {
            summary.warnings.push(`export ${item.id}: ${error.message}`);
          }
        }
      }
    }

    summary.counts.exportNodes = exportNodes.length;
    summary.counts.exportedFiles = downloaded;
    console.log(`exports: ${downloaded}/${exportNodes.length} files`);
  } catch (error) {
    summary.warnings.push(`exports: ${error.message}`);
    console.warn(`exports: ${error.message}`);
  }
}

// 5. Превью стартового узла.
{
  try {
    const params = new URLSearchParams({ ids: startNodeId, format: 'png', scale: '1' });
    const response = await request(`/images/${fileKey}?${params}`);
    const url = response.images?.[startNodeId];
    if (url) {
      const { bytes } = await downloadTo(url, join(framesDir, `${slug(startNodeId)}.png`));
      summary.counts.frameBytes = bytes;
      console.log(`frame ${startNodeId}: saved`);
    } else {
      summary.warnings.push(`frame ${startNodeId}: no url`);
    }
  } catch (error) {
    summary.warnings.push(`frame ${startNodeId}: ${error.message}`);
    console.warn(`frame ${startNodeId}: ${error.message}`);
  }
}

summary.requests = requests;
summary.finishedAt = new Date().toISOString();
await writeFile(join(rawDir, 'fetch-summary.json'), JSON.stringify(summary, null, 2));
console.log(`готово: requests=${requests}, warnings=${summary.warnings.length}`);

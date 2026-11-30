#!/usr/bin/env node
import { lstat, readFile, realpath, stat } from 'node:fs/promises';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import Ajv from 'ajv';
import addFormats from 'ajv-formats';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const targetDir = join(root, 'packages', 'ui', 'src', 'assets');
const sourceDir = join(root, 'prj_design', 'raw', 'assets');

const paths = {
  kitPlan: join(root, 'prj_design', 'kit-plan.json'),
  manifest: join(root, 'prj_design', 'asset-manifest.json'),
  kitPlanSchema: join(here, 'schemas', 'kit-plan.schema.json'),
  manifestSchema: join(here, 'schemas', 'asset-manifest.schema.json'),
};

const compare = (left, right) => (left < right ? -1 : left > right ? 1 : 0);

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function pushError(errors, path, code, message) {
  errors.push({ path, code, message });
}

function schemaErrors(file, errors) {
  return asArray(errors).map((error) => ({
    path: `${file}${error.instancePath ?? ''}`,
    code: 'SCHEMA',
    message: `${error.keyword}: ${error.message}`,
  }));
}

function sortErrors(errors) {
  return errors.sort(
    (left, right) =>
      compare(left.path, right.path) ||
      compare(left.code, right.code) ||
      compare(left.message, right.message),
  );
}

function isInside(base, target) {
  const relativePath = relative(base, target);
  return relativePath === '' || (!relativePath.startsWith('..') && !isAbsolute(relativePath));
}

async function readJson(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    error.file = file;
    throw error;
  }
}

async function loadValidator() {
  const [kitPlanSchema, manifestSchema] = await Promise.all([
    readJson(paths.kitPlanSchema),
    readJson(paths.manifestSchema),
  ]);

  const ajv = new Ajv({
    allErrors: true,
    strict: true,
    coerceTypes: false,
    removeAdditional: false,
    useDefaults: false,
    logger: false,
  });
  addFormats(ajv);

  return {
    validateKitPlan: ajv.compile(kitPlanSchema),
    validateManifest: ajv.compile(manifestSchema),
  };
}

function selectedAssets(kitPlan, errors) {
  const selected = new Map();

  for (const [index, asset] of asArray(kitPlan?.assets).entries()) {
    const status = asset?.status ?? 'selected';
    if (status !== 'selected') continue;

    const nodeId = asset?.nodeId;
    if (typeof nodeId !== 'string' || nodeId.length === 0) continue;
    if (selected.has(nodeId)) {
      pushError(
        errors,
        `kit-plan.json.assets[${index}].nodeId`,
        'PLAN_DUP_NODE',
        `selected asset nodeId duplicated: ${nodeId}`,
      );
      continue;
    }

    const localName = typeof asset.localName === 'string' ? asset.localName : '';
    if (localName.length === 0) {
      pushError(
        errors,
        `kit-plan.json.assets[${index}].localName`,
        'LOCAL_NAME_MISSING',
        `selected asset has no localName: ${nodeId}`,
      );
    }

    selected.set(nodeId, { ...asset, localName });
  }

  return selected;
}

async function checkTarget(manifest, index, errors) {
  const localName = typeof manifest.localName === 'string' ? manifest.localName : '';
  const targetPath = resolve(root, manifest.target);
  const expectedTarget = resolve(targetDir, localName);

  if (!isInside(targetDir, targetPath)) {
    pushError(
      errors,
      `asset-manifest.json[${index}].target`,
      'TARGET_OUTSIDE',
      `target is outside assets: ${manifest.target}`,
    );
    return;
  }

  if (targetPath !== expectedTarget) {
    pushError(
      errors,
      `asset-manifest.json[${index}].target`,
      'TARGET_PATH_MISMATCH',
      `target does not match localName: ${manifest.target}`,
    );
  }

  let info;
  try {
    info = await lstat(targetPath);
  } catch (error) {
    if (error?.code === 'ENOENT') {
      pushError(
        errors,
        `asset-manifest.json[${index}].target`,
        'TARGET_MISSING',
        `target not found: ${manifest.target}`,
      );
      return;
    }
    pushError(
      errors,
      `asset-manifest.json[${index}].target`,
      'TARGET_ERROR',
      `${error.message}: ${manifest.target}`,
    );
    return;
  }

  if (!info.isFile()) {
    pushError(
      errors,
      `asset-manifest.json[${index}].target`,
      'TARGET_NOT_FILE',
      `target is not a regular file: ${manifest.target}`,
    );
    return;
  }

  const realTarget = await realpath(targetPath);
  if (!isInside(targetDir, realTarget)) {
    pushError(
      errors,
      `asset-manifest.json[${index}].target`,
      'TARGET_OUTSIDE',
      `target resolves outside assets: ${manifest.target}`,
    );
  }

  const targetStat = await stat(targetPath);
  if (targetStat.size === 0) {
    pushError(
      errors,
      `asset-manifest.json[${index}].target`,
      'TARGET_EMPTY',
      `target is empty: ${manifest.target}`,
    );
  }
}

function checkSource(manifest, index, errors) {
  const sourcePath = resolve(root, manifest.source);
  if (!isInside(sourceDir, sourcePath)) {
    pushError(
      errors,
      `asset-manifest.json[${index}].source`,
      'SOURCE_OUTSIDE',
      `source is outside raw assets: ${manifest.source}`,
    );
  }
}

async function validateAssets(kitPlan, manifest, validators) {
  const errors = [];

  if (!validators.validateKitPlan(kitPlan ?? {})) {
    errors.push(...schemaErrors('kit-plan.json', validators.validateKitPlan.errors));
  }
  if (!validators.validateManifest(manifest)) {
    errors.push(...schemaErrors('asset-manifest.json', validators.validateManifest.errors));
  }

  const selected = selectedAssets(kitPlan, errors);
  const manifestEntries = asArray(manifest);
  const manifestByNodeId = new Map();
  const localNames = new Set();

  for (const [index, entry] of manifestEntries.entries()) {
    const nodeId = entry?.nodeId;
    if (typeof nodeId !== 'string' || nodeId.length === 0) continue;

    if (manifestByNodeId.has(nodeId)) {
      pushError(
        errors,
        `asset-manifest.json[${index}].nodeId`,
        'MANIFEST_DUP_NODE',
        `manifest nodeId duplicated: ${nodeId}`,
      );
      continue;
    }
    manifestByNodeId.set(nodeId, entry);

    const planned = selected.get(nodeId);
    if (!planned) {
      pushError(
        errors,
        `asset-manifest.json[${index}].nodeId`,
        'MANIFEST_ORPHAN',
        `manifest asset is not selected in kit-plan: ${nodeId}`,
      );
      continue;
    }

    const localName = typeof entry.localName === 'string' ? entry.localName : '';
    if (localName.length > 0) {
      if (localNames.has(localName)) {
        pushError(
          errors,
          `asset-manifest.json[${index}].localName`,
          'DUP_LOCAL_NAME',
          `manifest localName duplicated: ${localName}`,
        );
      } else {
        localNames.add(localName);
      }
    }

    if (planned.localName && localName !== planned.localName) {
      pushError(
        errors,
        `asset-manifest.json[${index}].localName`,
        'LOCAL_NAME_MISMATCH',
        `localName differs from kit-plan: ${nodeId}`,
      );
    }

    if (
      typeof planned.format === 'string' &&
      planned.format.length > 0 &&
      typeof entry.format === 'string' &&
      entry.format.length > 0 &&
      planned.format !== entry.format
    ) {
      pushError(
        errors,
        `asset-manifest.json[${index}].format`,
        'FORMAT_MISMATCH',
        `format differs from kit-plan: ${nodeId}`,
      );
    }

    checkSource(entry, index, errors);
    await checkTarget(entry, index, errors);
  }

  for (const nodeId of selected.keys()) {
    if (!manifestByNodeId.has(nodeId)) {
      pushError(
        errors,
        'asset-manifest.json',
        'MANIFEST_MISSING',
        `selected asset missing from manifest: ${nodeId}`,
      );
    }
  }

  return sortErrors(errors);
}

async function checkFiles() {
  const validators = await loadValidator();
  const [kitPlan, manifest] = await Promise.all([
    readJson(paths.kitPlan),
    readJson(paths.manifest),
  ]);
  return validateAssets(kitPlan, manifest, validators);
}

async function main() {
  try {
    const errors = await checkFiles();
    if (errors.length === 0) {
      console.log('kit-plan2assets: ok');
      return 0;
    }
    for (const error of errors) {
      console.error(`${error.path}: [${error.code}] ${error.message}`);
    }
    process.exitCode = 1;
    return 1;
  } catch (error) {
    console.error(`${error.file ?? 'kit-plan2assets'}: ${error.message}`);
    process.exitCode = 1;
    return 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}

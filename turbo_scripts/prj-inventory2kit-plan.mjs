#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import Ajv from 'ajv';
import addFormats from 'ajv-formats';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');

export const defaultPaths = {
  inventory: join(root, 'prj_design', 'inventory.json'),
  kitPlan: join(root, 'prj_design', 'kit-plan.json'),
  inventorySchema: join(here, 'schemas', 'inventory.schema.json'),
  kitPlanSchema: join(here, 'schemas', 'kit-plan.schema.json'),
};

const compare = (left, right) => (left < right ? -1 : left > right ? 1 : 0);

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function nameOf(value) {
  if (typeof value === 'string') return value;
  if (!value || typeof value !== 'object') return null;
  for (const key of ['id', 'nodeId', 'name', 'key']) {
    if (typeof value[key] === 'string' && value[key].length > 0) return value[key];
  }
  return null;
}

function valuesOf(value) {
  return asArray(value).map(nameOf).filter(Boolean);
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

async function readJson(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    error.file = file;
    throw error;
  }
}

export async function loadValidator(paths = defaultPaths) {
  const [inventorySchema, kitPlanSchema] = await Promise.all([
    readJson(paths.inventorySchema),
    readJson(paths.kitPlanSchema),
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
    validateInventory: ajv.compile(inventorySchema),
    validateKitPlan: ajv.compile(kitPlanSchema),
  };
}

export function validateTransition(inventory, kitPlan, validators) {
  const errors = [];
  const source = inventory ?? {};
  const plan = kitPlan ?? {};

  if (!validators.validateInventory(source)) {
    errors.push(...schemaErrors('inventory.json', validators.validateInventory.errors));
  }
  if (!validators.validateKitPlan(plan)) {
    errors.push(...schemaErrors('kit-plan.json', validators.validateKitPlan.errors));
  }

  const inventoryComponents = asArray(source.components);
  const inventoryAssets = asArray(source.assets);
  const inventoryStyles = asArray(source.styles);
  const inventoryVariables = asArray(source.variables);
  const planComponents = asArray(plan.components);
  const planAssets = asArray(plan.assets);

  const componentIds = new Map();
  for (const [index, component] of inventoryComponents.entries()) {
    const id = component?.id;
    if (typeof id !== 'string' || id.length === 0) continue;
    if (componentIds.has(id)) {
      pushError(
        errors,
        `inventory.json.components[${index}].id`,
        'DUP_ID',
        `component id duplicated: ${id}`,
      );
    } else {
      componentIds.set(id, component);
    }
  }

  const assetIds = new Map();
  for (const [index, asset] of inventoryAssets.entries()) {
    const nodeId = asset?.nodeId;
    if (typeof nodeId !== 'string' || nodeId.length === 0) continue;
    if (assetIds.has(nodeId)) {
      pushError(
        errors,
        `inventory.json.assets[${index}].nodeId`,
        'DUP_ID',
        `asset nodeId duplicated: ${nodeId}`,
      );
    } else {
      assetIds.set(nodeId, asset);
    }
  }

  const tokenSourceIds = new Set();
  for (const [collection, items] of [
    ['styles', inventoryStyles],
    ['variables', inventoryVariables],
  ]) {
    for (const [index, item] of items.entries()) {
      const id = nameOf(item);
      if (!id) continue;
      if (tokenSourceIds.has(id)) {
        pushError(
          errors,
          `inventory.json.${collection}[${index}]`,
          'DUP_ID',
          `token source id duplicated: ${id}`,
        );
      } else {
        tokenSourceIds.add(id);
      }
    }
  }

  const plannedComponents = new Map();
  for (const [index, component] of planComponents.entries()) {
    const componentId = component?.componentId;
    if (typeof componentId !== 'string' || componentId.length === 0) continue;
    if (plannedComponents.has(componentId)) {
      pushError(
        errors,
        `kit-plan.json.components[${index}].componentId`,
        'DUP_ID',
        `kit-plan component duplicated: ${componentId}`,
      );
      continue;
    }
    plannedComponents.set(componentId, component);

    const inventoryComponent = componentIds.get(componentId);
    if (!inventoryComponent) {
      pushError(
        errors,
        `kit-plan.json.components[${index}].componentId`,
        'REF_MISSING',
        `component not found in inventory: ${componentId}`,
      );
      continue;
    }

    const status = component.status ?? 'planned';
    if (status === 'planned' && (component.props === undefined || component.props === null)) {
      pushError(
        errors,
        `kit-plan.json.components[${index}].props`,
        'PROPS_MISSING',
        `planned component has no props: ${componentId}`,
      );
    }

    if (status === 'planned') {
      const inventoryStates = valuesOf(inventoryComponent.states);
      const planStates = new Set(valuesOf(component.states));
      for (const state of inventoryStates) {
        if (!planStates.has(state)) {
          pushError(
            errors,
            `kit-plan.json.components[${index}].states`,
            'STATE_COVERAGE',
            `state not covered: ${componentId} / ${state}`,
          );
        }
      }
    }
  }

  for (const componentId of componentIds.keys()) {
    if (!plannedComponents.has(componentId)) {
      pushError(
        errors,
        `kit-plan.json.components`,
        'COVERAGE_MISSING',
        `inventory component not planned: ${componentId}`,
      );
    }
  }

  const selectedAssets = new Set();
  const localNames = new Set();
  for (const [index, asset] of planAssets.entries()) {
    const nodeId = asset?.nodeId;
    if (typeof nodeId !== 'string' || nodeId.length === 0) continue;
    selectedAssets.add(nodeId);

    if (!assetIds.has(nodeId)) {
      pushError(
        errors,
        `kit-plan.json.assets[${index}].nodeId`,
        'REF_MISSING',
        `asset not found in inventory: ${nodeId}`,
      );
    }

    const status = asset.status ?? 'selected';
    const localName = typeof asset.localName === 'string' ? asset.localName : '';
    const source = typeof asset.source === 'string' ? asset.source : '';
    if (status === 'selected' && localName.length === 0) {
      pushError(
        errors,
        `kit-plan.json.assets[${index}].localName`,
        'ASSET_LOCAL_NAME_MISSING',
        `selected asset has no localName: ${nodeId}`,
      );
    }
    if (status === 'selected' && source.length === 0) {
      pushError(
        errors,
        `kit-plan.json.assets[${index}].source`,
        'ASSET_SOURCE_MISSING',
        `selected asset has no source: ${nodeId}`,
      );
    }
    if (source.length > 0 && !source.startsWith('prj_design/raw/assets/')) {
      pushError(
        errors,
        `kit-plan.json.assets[${index}].source`,
        'ASSET_SOURCE_OUTSIDE',
        `source is outside raw assets: ${source}`,
      );
    }
    if (localName.length > 0) {
      if (localNames.has(localName)) {
        pushError(
          errors,
          `kit-plan.json.assets[${index}].localName`,
          'DUP_LOCAL_NAME',
          `asset localName duplicated: ${localName}`,
        );
      } else {
        localNames.add(localName);
      }
    }
  }

  for (const nodeId of assetIds.keys()) {
    if (!selectedAssets.has(nodeId)) {
      pushError(
        errors,
        'kit-plan.json.assets',
        'COVERAGE_MISSING',
        `inventory asset not accounted for: ${nodeId}`,
      );
    }
  }

  const tokenMappings = asArray(plan.tokens?.mapping);
  for (const [index, mapping] of tokenMappings.entries()) {
    const sourceId = mapping?.sourceId;
    if (typeof sourceId !== 'string' || sourceId.length === 0) continue;
    if (!tokenSourceIds.has(sourceId)) {
      pushError(
        errors,
        `kit-plan.json.tokens.mapping[${index}].sourceId`,
        'TOKEN_REF_MISSING',
        `token source not found in inventory: ${sourceId}`,
      );
    }
  }

  return sortErrors(errors);
}

export async function checkFiles(paths = defaultPaths) {
  const validators = await loadValidator(paths);
  const [inventory, kitPlan] = await Promise.all([
    readJson(paths.inventory),
    readJson(paths.kitPlan),
  ]);
  return validateTransition(inventory, kitPlan, validators);
}

export async function main() {
  try {
    const errors = await checkFiles();
    if (errors.length === 0) {
      console.log('inventory2kit-plan: ok');
      return 0;
    }
    for (const error of errors) {
      console.error(`${error.path}: [${error.code}] ${error.message}`);
    }
    process.exitCode = 1;
    return 1;
  } catch (error) {
    console.error(`${error.file ?? 'inventory2kit-plan'}: ${error.message}`);
    process.exitCode = 1;
    return 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}

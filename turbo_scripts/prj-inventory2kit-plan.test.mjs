import assert from 'node:assert/strict';
import { test } from 'node:test';

import { loadValidator, validateTransition } from './prj-inventory2kit-plan.mjs';

const validators = await loadValidator();

function inventory() {
  return {
    components: [
      {
        id: 'cmp.button',
        name: 'Button',
        states: ['default', 'disabled'],
      },
    ],
    assets: [
      {
        nodeId: '1:2',
        name: 'Logo',
      },
    ],
    styles: [
      {
        id: 'style.primary',
      },
    ],
    variables: [],
    unknown: [],
  };
}

function kitPlan() {
  return {
    components: [
      {
        componentId: 'cmp.button',
        status: 'planned',
        props: {
          variant: 'string',
        },
        states: ['default', 'disabled'],
      },
    ],
    assets: [
      {
        nodeId: '1:2',
        source: 'prj_design/raw/assets/logo.svg',
        localName: 'logo.svg',
        status: 'selected',
      },
    ],
    tokens: {
      mapping: [
        {
          sourceId: 'style.primary',
          token: '--color-primary',
        },
      ],
    },
    openQuestions: [],
  };
}

function codes(errors) {
  return errors.map((error) => error.code);
}

test('valid inventory and plan pass', () => {
  assert.deepEqual(validateTransition(inventory(), kitPlan(), validators), []);
});

test('missing component reference is reported', () => {
  const plan = kitPlan();
  plan.components[0].componentId = 'cmp.missing';
  const errors = validateTransition(inventory(), plan, validators);
  assert.ok(codes(errors).includes('REF_MISSING'));
  assert.ok(codes(errors).includes('COVERAGE_MISSING'));
});

test('planned component without props is reported', () => {
  const plan = kitPlan();
  delete plan.components[0].props;
  const errors = validateTransition(inventory(), plan, validators);
  assert.ok(codes(errors).includes('PROPS_MISSING'));
});

test('uncovered state is reported', () => {
  const plan = kitPlan();
  plan.components[0].states = ['default'];
  const errors = validateTransition(inventory(), plan, validators);
  assert.ok(codes(errors).includes('STATE_COVERAGE'));
});

test('deferred component does not require props or states', () => {
  const plan = kitPlan();
  plan.components[0] = {
    componentId: 'cmp.button',
    status: 'deferred',
  };
  assert.deepEqual(validateTransition(inventory(), plan, validators), []);
});

test('duplicate local asset names are reported', () => {
  const source = inventory();
  source.assets.push({ nodeId: '1:3', name: 'Logo small' });
  const plan = kitPlan();
  plan.assets.push({ nodeId: '1:3', localName: 'logo.svg', status: 'selected' });
  const errors = validateTransition(source, plan, validators);
  assert.ok(codes(errors).includes('DUP_LOCAL_NAME'));
});

test('inventory asset without plan entry is reported', () => {
  const source = inventory();
  source.assets.push({ nodeId: '1:3', name: 'Logo small' });
  const errors = validateTransition(source, kitPlan(), validators);
  assert.ok(codes(errors).includes('COVERAGE_MISSING'));
});

test('unused asset is accounted for without localName', () => {
  const plan = kitPlan();
  plan.assets[0] = { nodeId: '1:2', status: 'unused' };
  assert.deepEqual(validateTransition(inventory(), plan, validators), []);
});

test('selected asset without localName is reported', () => {
  const plan = kitPlan();
  plan.assets[0] = {
    nodeId: '1:2',
    source: 'prj_design/raw/assets/logo.svg',
    status: 'selected',
  };
  const errors = validateTransition(inventory(), plan, validators);
  assert.ok(codes(errors).includes('ASSET_LOCAL_NAME_MISSING'));
});

test('selected asset without source is reported', () => {
  const plan = kitPlan();
  plan.assets[0] = { nodeId: '1:2', localName: 'logo.svg', status: 'selected' };
  const errors = validateTransition(inventory(), plan, validators);
  assert.ok(codes(errors).includes('ASSET_SOURCE_MISSING'));
});

test('unknown token source is reported', () => {
  const plan = kitPlan();
  plan.tokens.mapping[0].sourceId = 'style.missing';
  const errors = validateTransition(inventory(), plan, validators);
  assert.ok(codes(errors).includes('TOKEN_REF_MISSING'));
});

test('duplicate inventory component id is reported', () => {
  const source = inventory();
  source.components.push({ id: 'cmp.button', name: 'Button duplicate' });
  const errors = validateTransition(source, kitPlan(), validators);
  assert.ok(codes(errors).includes('DUP_ID'));
});

test('invalid shape is reported by Ajv', () => {
  const plan = kitPlan();
  delete plan.openQuestions;
  const errors = validateTransition(inventory(), plan, validators);
  assert.ok(codes(errors).includes('SCHEMA'));
});

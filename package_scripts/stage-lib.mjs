import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

export const root = resolve(import.meta.dirname, '..');

export const stages = [
  {
    id: '00',
    title: 'Окружение',
    owner: 'setup',
    command: '/00-env',
    report: 'agent_report/00-report.md',
    requires: [],
  },
  {
    id: '01a',
    title: 'UI-кит',
    owner: 'dev',
    command: '/01a-ui-kit',
    report: 'agent_report/01a-ui-toolkit.md',
    requires: ['agent_report/00-project-contract.md', 'agent_report/quality-passport.md'],
  },
  {
    id: '01b',
    title: 'Storybook',
    owner: 'dev',
    command: '/01b-storybook',
    report: 'agent_report/01b-storybook.md',
    requires: [
      'app_design/inventory.json',
      'app_design/token-plan.md',
      'app_design/component-plan.md',
      'app_design/story-plan.md',
    ],
  },
  {
    id: '02',
    title: 'QA Storybook',
    owner: 'qa',
    command: '/02-qa-storybook',
    report: 'agent_report/02-qa-storybook.md',
    requires: ['app_design/story-plan.md'],
  },
  {
    id: '03',
    title: 'Приложение',
    owner: 'dev',
    command: '/03-app',
    report: 'agent_report/03-app.md',
    requires: ['app_design/component-plan.md'],
  },
  {
    id: '04a',
    title: 'Тест-дизайн',
    owner: 'qa',
    command: '/04a-qa-prep',
    report: 'agent_report/04a-test-design.md',
    requires: ['agent_report/03-app.md'],
  },
  {
    id: '04b',
    title: 'Прогон тестов',
    owner: 'qa',
    command: '/04b-qa-run',
    report: 'agent_report/04b-qa-run.md',
    requires: ['agent_report/04a-test-design.md'],
  },
];

export function getStage(id) {
  return stages.find((stage) => stage.id === id);
}

export function previousStages(id) {
  const index = stages.findIndex((stage) => stage.id === id);

  return index <= 0 ? [] : stages.slice(0, index);
}

export function checkStage(stage) {
  const problems = new Map();

  for (const previous of previousStages(stage.id)) {
    if (!existsSync(resolve(root, previous.report))) {
      problems.set(previous.report, `нет отчёта ${previous.report}`);
    }
  }

  for (const required of stage.requires) {
    if (!existsSync(resolve(root, required))) {
      problems.set(required, `нет файла ${required}`);
    }
  }

  return [...problems.values()];
}

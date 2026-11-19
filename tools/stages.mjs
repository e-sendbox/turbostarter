import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const root = resolve(import.meta.dirname, '..');
export const approvalsPath = resolve(root, 'stages/approvals.json');

export const stages = [
  {
    id: '00',
    title: 'Окружение',
    owner: 'setup',
    command: '/00-env',
    report: 'stages/00-report.md',
    requires: [],
  },
  {
    id: '01a',
    title: 'UI-кит',
    owner: 'dev',
    command: '/01a-ui-kit',
    report: 'stages/01a-ui-toolkit.md',
    requires: ['stages/00-project-contract.md', 'stages/quality-passport.md'],
  },
  {
    id: '01b',
    title: 'Storybook',
    owner: 'dev',
    command: '/01b-storybook',
    report: 'stages/01b-storybook.md',
    requires: [
      'design/inventory.json',
      'design/token-plan.md',
      'design/component-plan.md',
      'design/story-plan.md',
    ],
  },
  {
    id: '02',
    title: 'QA Storybook',
    owner: 'qa',
    command: '/02-qa-storybook',
    report: 'stages/02-qa-storybook.md',
    requires: ['design/story-plan.md'],
  },
  {
    id: '03',
    title: 'Приложение',
    owner: 'dev',
    command: '/03-app',
    report: 'stages/03-app.md',
    requires: ['design/component-plan.md'],
  },
  {
    id: '04a',
    title: 'Тест-дизайн',
    owner: 'qa',
    command: '/04a-qa-prep',
    report: 'stages/04a-test-design.md',
    requires: ['stages/03-app.md'],
  },
  {
    id: '04b',
    title: 'Прогон тестов',
    owner: 'qa',
    command: '/04b-qa-run',
    report: 'stages/04b-qa-run.md',
    requires: ['stages/04a-test-design.md'],
  },
];

export function getStage(id) {
  return stages.find((stage) => stage.id === id);
}

export function previousStages(id) {
  const index = stages.findIndex((stage) => stage.id === id);

  return index <= 0 ? [] : stages.slice(0, index);
}

export function nextStage(id) {
  const index = stages.findIndex((stage) => stage.id === id);

  return index >= 0 ? stages[index + 1] : undefined;
}

export function readApprovals() {
  if (!existsSync(approvalsPath)) {
    return { approved: {} };
  }

  const data = JSON.parse(readFileSync(approvalsPath, 'utf8'));

  return { approved: data.approved ?? {} };
}

export function writeApprovals(data) {
  writeFileSync(approvalsPath, `${JSON.stringify(data, null, 2)}\n`);
}

export function sha256(filePath) {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex');
}

export function verifyChain(stage, approvals) {
  const problems = [];

  for (const previous of previousStages(stage.id)) {
    const approval = approvals[previous.id];

    if (!approval) {
      problems.push(`этап ${previous.id} (${previous.title}) не подтверждён`);
      continue;
    }

    const reportPath = resolve(root, previous.report);

    if (!existsSync(reportPath)) {
      problems.push(`нет отчёта ${previous.report}`);
      continue;
    }

    if (sha256(reportPath) !== approval.sha256) {
      problems.push(`отчёт ${previous.report} изменён после подтверждения`);
    }
  }

  for (const required of stage.requires) {
    if (!existsSync(resolve(root, required))) {
      problems.push(`нет файла ${required}`);
    }
  }

  return problems;
}

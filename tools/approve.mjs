import { statSync } from 'node:fs';
import { resolve } from 'node:path';

import {
  getStage,
  nextStage,
  readApprovals,
  root,
  sha256,
  stages,
  verifyChain,
  writeApprovals,
} from './stages.mjs';

const id = process.argv[2];

if (!id) {
  console.error('Укажи этап: pnpm stage:approve <id>');
  console.error(`Доступные этапы: ${stages.map((stage) => stage.id).join(', ')}`);
  process.exit(2);
}

const stage = getStage(id);

if (!stage) {
  console.error(`Неизвестный этап: ${id}`);
  process.exit(2);
}

const data = readApprovals();
const problems = verifyChain(stage, data.approved);

if (problems.length > 0) {
  console.error(`Стоп: этап ${stage.id} (${stage.title}) нельзя подтвердить.`);

  for (const problem of problems) {
    console.error(`- ${problem}`);
  }

  process.exit(1);
}

const reportPath = resolve(root, stage.report);

try {
  if (statSync(reportPath).size === 0) {
    console.error(`Стоп: отчёт ${stage.report} пустой.`);
    process.exit(1);
  }
} catch {
  console.error(`Стоп: нет отчёта ${stage.report}.`);
  process.exit(1);
}

const later = stages.slice(stages.indexOf(stage) + 1).filter((item) => data.approved[item.id]);

if (later.length > 0) {
  console.error('Стоп: более поздние этапы уже подтверждены.');
  console.error(`Сначала сбрось цепочку: pnpm stage:reset ${stage.id}`);
  process.exit(1);
}

data.approved[stage.id] = {
  approvedAt: new Date().toISOString(),
  report: stage.report,
  sha256: sha256(reportPath),
};

writeApprovals(data);

const following = nextStage(stage.id);

console.log(`Этап ${stage.id} (${stage.title}) подтверждён.`);
console.log(`Отчёт: ${stage.report}`);
console.log(
  following ? `Следующий этап: ${following.id} (${following.command})` : 'Это последний этап.',
);

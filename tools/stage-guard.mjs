import { getStage, readApprovals, stages, verifyChain } from './stages.mjs';

const id = process.argv[2];

if (!id) {
  console.error('Укажи этап: pnpm stage:guard <id>');
  console.error(`Доступные этапы: ${stages.map((stage) => stage.id).join(', ')}`);
  process.exit(2);
}

const stage = getStage(id);

if (!stage) {
  console.error(`Неизвестный этап: ${id}`);
  process.exit(2);
}

const approvals = readApprovals().approved;
const problems = verifyChain(stage, approvals);

if (problems.length > 0) {
  console.error(`Стоп: этап ${stage.id} (${stage.title}) пока нельзя начинать.`);

  for (const problem of problems) {
    console.error(`- ${problem}`);
  }

  console.error('Проверь отчёты и подтверди нужный этап: pnpm stage:approve <id>');
  process.exit(1);
}

console.log(`Страж пройден: этап ${stage.id} (${stage.title}) можно начинать.`);

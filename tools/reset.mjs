import {
  getStage,
  readApprovals,
  stages,
  writeApprovals,
} from './stages.mjs';

const id = process.argv[2];

if (!id) {
  console.error('Укажи этап, с которого сбросить подтверждения: pnpm stage:reset <id>');
  console.error(`Доступные этапы: ${stages.map((stage) => stage.id).join(', ')}`);
  process.exit(2);
}

const stage = getStage(id);

if (!stage) {
  console.error(`Неизвестный этап: ${id}`);
  process.exit(2);
}

const data = readApprovals();
const index = stages.indexOf(stage);
const removed = stages
  .slice(index)
  .filter((item) => data.approved[item.id])
  .map((item) => item.id);

for (const removedId of removed) {
  delete data.approved[removedId];
}

writeApprovals(data);

if (removed.length === 0) {
  console.log(`У этапа ${stage.id} и позже нечего сбрасывать.`);
} else {
  console.log(`Сброшены подтверждения: ${removed.join(', ')}`);
}

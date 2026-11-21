import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import { checkStage, getStage, root, stages } from './stage-lib.mjs';

const [command, id] = process.argv.slice(2);

function usage() {
  console.error('Использование: node package_scripts/stage.mjs <status|check> [id]');
  console.error(`Этапы: ${stages.map((stage) => stage.id).join(', ')}`);
}

function stageOrExit() {
  if (!id) {
    usage();
    process.exit(2);
  }

  const stage = getStage(id);

  if (!stage) {
    console.error(`Неизвестный этап: ${id}`);
    process.exit(2);
  }

  return stage;
}

function status() {
  const rows = stages.map((stage) => ({
    id: stage.id,
    title: stage.title,
    state: existsSync(resolve(root, stage.report)) ? 'отчёт есть' : 'нет отчёта',
    report: stage.report,
  }));

  const idWidth = Math.max(...rows.map((row) => row.id.length));
  const titleWidth = Math.max(...rows.map((row) => row.title.length));

  for (const row of rows) {
    console.log(
      `${row.id.padEnd(idWidth)}  ${row.title.padEnd(titleWidth)}  ${row.state}  ${row.report}`,
    );
  }

  const next = rows.find((row) => row.state === 'нет отчёта');

  if (next) {
    console.log(`\nСледующий этап: ${next.id}`);
  } else {
    console.log('\nВсе отчёты на месте.');
  }
}

function check() {
  const stage = stageOrExit();
  const problems = checkStage(stage);

  if (problems.length > 0) {
    console.error(`Стоп: этап ${stage.id} (${stage.title}) пока нельзя начинать.`);

    for (const problem of problems) {
      console.error(`- ${problem}`);
    }

    console.error('Проверь отчёты и обязательные файлы: npm run stage:status');
    process.exit(1);
  }

  console.log(`Проверка пройдена: этап ${stage.id} (${stage.title}) можно начинать.`);
}

if (command === 'status') {
  status();
} else if (command === 'check') {
  check();
} else {
  usage();
  process.exit(2);
}

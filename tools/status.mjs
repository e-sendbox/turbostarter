import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import { readApprovals, root, sha256, stages } from './stages.mjs';

const approvals = readApprovals().approved;
const rows = stages.map((stage) => {
  const reportPath = resolve(root, stage.report);
  const approval = approvals[stage.id];
  let status = 'нет отчёта';

  if (existsSync(reportPath)) {
    if (!approval) {
      status = 'ждёт проверки';
    } else if (sha256(reportPath) === approval.sha256) {
      status = 'принят';
    } else {
      status = 'устарел';
    }
  }

  return {
    id: stage.id,
    title: stage.title,
    status,
    report: stage.report,
  };
});

const idWidth = Math.max(...rows.map((row) => row.id.length));
const titleWidth = Math.max(...rows.map((row) => row.title.length));

for (const row of rows) {
  console.log(
    `${row.id.padEnd(idWidth)}  ${row.title.padEnd(titleWidth)}  ${row.status}  ${row.report}`,
  );
}

const pending = rows.find(
  (row) => row.status === 'ждёт проверки' || row.status === 'устарел',
);

if (pending) {
  console.log(
    pending.status === 'устарел'
      ? `\nОтчёт изменён после подтверждения. Переподтверди: pnpm stage:approve ${pending.id}`
      : `\nЖдёт подтверждения: pnpm stage:approve ${pending.id}`,
  );
} else {
  const next = rows.find((row) => row.status === 'нет отчёта');

  if (next) {
    console.log(`\nСледующий этап: ${next.id}`);
  }
}

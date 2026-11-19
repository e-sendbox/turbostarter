# AGENTS.md

Контракт харнеса: агент → команда → страж → работа → отчёт → подтверждение человека.

`AGENTS.md` — источник правды для агентов. `README.md` — инструкция для человека.

## Как проходит этап

1. Человек запускает команду этапа.
2. Агент первым делом выполняет `pnpm stage:guard <id>`.
3. Страж проверяет подтверждения предыдущих этапов и хеши их отчётов.
4. Агент делает только этот этап.
5. Агент пишет отчёт по указанному пути.
6. Агент останавливается.
7. Человек проверяет результат и запускает `pnpm stage:approve <id>`.

## Этапы

| id  | Этап          | Агент | Команда            | Отчёт                       |
| --- | ------------- | ----- | ------------------ | --------------------------- |
| 00  | Окружение     | setup | `/00-env`          | `stages/00-report.md`       |
| 01a | UI-кит        | dev   | `/01a-ui-kit`      | `stages/01a-ui-toolkit.md`  |
| 01b | Storybook     | dev   | `/01b-storybook`   | `stages/01b-storybook.md`   |
| 02  | QA Storybook  | qa    | `/02-qa-storybook` | `stages/02-qa-storybook.md` |
| 03  | Приложение    | dev   | `/03-app`          | `stages/03-app.md`          |
| 04a | Тест-дизайн   | qa    | `/04a-qa-prep`     | `stages/04a-test-design.md` |
| 04b | Прогон тестов | qa    | `/04b-qa-run`      | `stages/04b-qa-run.md`      |

## Жёсткие правила

- Одна команда — один этап.
- Первый шаг всегда `pnpm stage:guard <id>`. Страж не пропустил — остановись.
- `pnpm stage:approve`, `pnpm stage:reset` и `stages/approvals.json` — только у человека.
- Следующий этап запускает человек.
- Отчёт пишется только по своему пути. Подтверждается только непустой отчёт.
- Если нужна новая зависимость — установку выполняет человек.
- Figma — только REST API. `FIGMA_TOKEN` и `FIGMA_FILE_KEY` — из переменных окружения.
- Токен не выводится в чат, логи и отчёты.
- Брейкпоинты: 390 / 768 / 1440.

## Зоны записи

| Агент | Можно                                                                      | Нельзя                                                                      |
| ----- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| setup | всё, кроме запрещённого                                                    | `.opencode`, `tools`, `AGENTS.md`, `stages/approvals.json`                  |
| dev   | `apps/*/src`, `packages/ui/src`, `packages/tokens/src`, `design`, `stages` | тесты, тестовые конфиги, `package.json`, lock-файл, `stages/approvals.json` |
| qa    | `tests`, `*.test.*`, `*.spec.*`, тестовые конфиги, `.storybook`, `stages`  | исходники приложения и пакетов, `package.json`, `stages/approvals.json`     |

## Команды

- `pnpm stage:status` — состояние этапов.
- `pnpm stage:guard <id>` — проверка, можно ли начинать этап.
- `pnpm stage:approve <id>` — подтверждение этапа. Только человек.
- `pnpm stage:reset <id>` — сброс подтверждений с этапа и позже. Только человек.
- `pnpm dev` — приложение и Storybook.
- `pnpm storybook` — только Storybook.
- `pnpm verify` — lint, typecheck, format, build.
- `pnpm test:unit`, `pnpm test:e2e`, `pnpm storybook:test`.
- `pnpm env:check`, `pnpm figma:check`, `pnpm browsers:install`.

## Turbo

Turbo запускает задачи внутри этапа: порядок, параллельность, кэш.

Между этапами нет `dependsOn`. Этапы запускает человек. Кэш Turbo не заменяет подтверждение.

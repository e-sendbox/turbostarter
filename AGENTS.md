# AGENTS.md

Контракт харнеса: агент → команда → проверка → работа → отчёт → человек запускает следующий этап.

`AGENTS.md` — источник правды для агентов. `README.md` — инструкция для человека.

## Как проходит этап

1. Человек запускает команду этапа.
2. Агент первым делом выполняет `npm run stage:check <id>`.
3. Проверка смотрит отчёты предыдущих этапов и обязательные файлы текущего.
4. Проверка не прошла — агент останавливается и показывает вывод.
5. Агент делает только этот этап.
6. Агент пишет отчёт по указанному пути.
7. Агент останавливается. Человек читает отчёт и сам запускает следующий этап.

## Этапы

| id  | Этап          | Агент | Команда            | Отчёт                             |
| --- | ------------- | ----- | ------------------ | --------------------------------- |
| 00  | Окружение     | setup | `/00-env`          | `agent_report/00-report.md`       |
| 01a | UI-кит        | dev   | `/01a-ui-kit`      | `agent_report/01a-ui-toolkit.md`  |
| 01b | Storybook     | dev   | `/01b-storybook`   | `agent_report/01b-storybook.md`   |
| 02  | QA Storybook  | qa    | `/02-qa-storybook` | `agent_report/02-qa-storybook.md` |
| 03  | Приложение    | dev   | `/03-app`          | `agent_report/03-app.md`          |
| 04a | Тест-дизайн   | qa    | `/04a-qa-prep`     | `agent_report/04a-test-design.md` |
| 04b | Прогон тестов | qa    | `/04b-qa-run`      | `agent_report/04b-qa-run.md`      |

## Жёсткие правила

- Одна команда — один этап.
- Первый шаг всегда `npm run stage:check <id>`. Проверка не прошла — остановись.
- Следующий этап запускает человек.
- Отчёт пишется только по своему пути.
- Если нужна новая зависимость — установку выполняет человек.
- Figma — только REST API. `FIGMA_TOKEN` и `FIGMA_FILE_KEY` — из переменных окружения.
- Токен не выводится в чат, логи и отчёты.
- Брейкпоинты: 390 / 768 / 1440.

## Зоны записи

| Агент | Можно                                                                                | Нельзя                                             |
| ----- | ------------------------------------------------------------------------------------ | -------------------------------------------------- |
| setup | всё, кроме запрещённого                                                              | `.opencode`, `package_scripts`, `AGENTS.md`        |
| dev   | `apps/*/src`, `packages/ui/src`, `packages/tokens/src`, `app_design`, `agent_report` | тесты, тестовые конфиги, `package.json`, lock-файл |
| qa    | `tests`, `*.test.*`, `*.spec.*`, тестовые конфиги, `.storybook`, `agent_report`      | исходники приложения и пакетов, `package.json`     |

## Команды

- `npm run stage:status` — какие отчёты уже есть.
- `npm run stage:check <id>` — проверка обязательных отчётов и файлов.
- `npm run dev` — приложение и Storybook.
- `npm run storybook` — только Storybook.
- `npm run verify` — lint, typecheck, format, build.
- `npm run test:unit`, `npm run test:e2e`, `npm run storybook:test`.
- `npm run env:check`, `npm run figma:check`, `npm run browsers:install`.

## Turbo

Turbo запускает задачи внутри этапа: порядок, параллельность, кэш.

Между этапами нет `dependsOn`. Этапы запускает человек.

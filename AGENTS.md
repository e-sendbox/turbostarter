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

| id  | Этап          | Агент | Команда            | Отчёт                         |
| --- | ------------- | ----- | ------------------ | ----------------------------- |
| 00  | Окружение     | setup | `/00-env`          | `prj_docs/00-report.md`       |
| 01a | UI-кит        | dev   | `/01a-ui-kit`      | `prj_docs/01a-ui-toolkit.md`  |
| 01b | Storybook     | dev   | `/01b-storybook`   | `prj_docs/01b-storybook.md`   |
| 02  | QA Storybook  | qa    | `/02-qa-storybook` | `prj_docs/02-qa-storybook.md` |
| 03  | Приложение    | dev   | `/03-app`          | `prj_docs/03-app.md`          |
| 04a | Тест-дизайн   | qa    | `/04a-qa-prep`     | `prj_docs/04a-test-design.md` |
| 04b | Прогон тестов | qa    | `/04b-qa-run`      | `prj_docs/04b-qa-run.md`      |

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

| Агент | Можно                                                                            | Нельзя                                             |
| ----- | -------------------------------------------------------------------------------- | -------------------------------------------------- |
| setup | всё, кроме запрещённого                                                          | `.opencode`, `package_scripts`, `AGENTS.md`        |
| dev   | `apps/*/src`, `packages/ui/src`, `packages/tokens/src`, `prj_design`, `prj_docs` | тесты, тестовые конфиги, `package.json`, lock-файл |
| qa    | `tests`, `*.test.*`, `*.spec.*`, тестовые конфиги, `.storybook`, `prj_docs`      | исходники приложения и пакетов, `package.json`     |

## Команды

- `npm run stage:status` — какие отчёты уже есть.
- `npm run stage:check <id>` — проверка обязательных отчётов и файлов.
- `npx turbo run env:build` — проверки окружения.
- `npm run ui:build` — UI-кит и токены.
- `npm run storybook:build` — витрина.
- `npm run app:build` — приложение.
- `npm run build:test:unit` — coverage и mutation для unit-тестов.
- `npm run test:unit:app` — прогон unit-тестов.
- `npm run build:test:e2e` — проверка E2E-тестов.
- `npm run test:e2e:app` — прогон E2E-тестов.
- `npm run storybook:test` — тесты Storybook.
- `npm run dev` — приложение и Storybook.
- `npm run storybook` — только Storybook.
- `npm run verify` — lint, typecheck, format.
- `npm run build` — app:build + storybook:build.
- `npm run test` — unit + e2e.
- `npm run env:check`, `npm run env:lint`, `npm run figma:check`, `npm run browsers:install`.

## Turbo

Задачи независимы. У каждой свой `dependsOn`:

- `app:build` → `lint`, `typecheck`, `knip`, `ui:build`;
- `ui:build` → `lint`, `typecheck`, `tokens:build`;
- `storybook:build` → `lint`, `typecheck`, `ui:build`;
- `tokens:build` → `lint`, `typecheck`;
- `test:coverage` → `lint`, `typecheck`;
- `mutation` → `lint`, `typecheck`;
- `build:test:unit` → `test:coverage`, `mutation`;
- `test:unit:app` → `build:test:unit`;
- `build:test:e2e` → `lint`, `typecheck`;
- `test:e2e:app` → `app:build`, `build:test:e2e`;
- `storybook:test` → `storybook:build`;
- `//#env:build` → `//#env:check`, `//#env:lint`.

Между этапами нет `dependsOn`. Этапы запускает человек.

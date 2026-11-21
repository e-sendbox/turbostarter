# turbo-starter

Шаблон репозитория для одного проекта: приложение, UI-кит и Storybook. Процесс разбит на этапы. Каждый этап запускает человек, он же решает, когда переходить к следующему.

## Что внутри

```text
turbo-starter/
├─ .opencode/
│  ├─ agent/          setup, dev, qa
│  └─ command/        команды этапов
├─ apps/
│  ├─ web/            приложение на React + Vite
│  └─ storybook/      витрина
├─ packages/
│  ├─ ui/             компоненты и stories
│  ├─ tokens/         токены из Figma
│  ├─ eslint-config/  общий ESLint
│  └─ typescript-config/
├─ prj_design/        сырьё и планы из Figma
├─ prj_docs/          отчёты этапов
├─ package_scripts/   stage, окружение, Figma
├─ turbo.json
└─ package.json
```

Пакеты объявлены в `package.json` → `workspaces`. `package_scripts/` — автоматизация репозитория; в `packages/` только переиспользуемые пакеты и конфиги.

## Требования

- Node.js >= 22.12
- npm 10.x (идёт вместе с Node.js)
- git

## Быстрый старт

```bash
npm install
npm run env:check
npm run dev
```

- приложение: http://localhost:5173
- Storybook: http://localhost:6006

Отдельные команды:

```bash
npm run app:build
npm run ui:build
npm run storybook:build
npm run storybook:test
npm run build:test:unit
npm run test:unit:app
npm run build:test:e2e
npm run test:e2e:app
npm run verify
```

Перед E2E один раз установи браузер:

```bash
npm run browsers:install
```

Для Figma экспортируй переменные в терминале до запуска opencode:

```bash
export FIGMA_TOKEN=...
export FIGMA_FILE_KEY=...
opencode
```

Проверка: `npm run figma:check`. Если opencode уже запущен, перезапусти его: окружение наследуется при старте.

## Как этим управлять

### Этапы

| id  | Этап          | Команда            | Отчёт                         |
| --- | ------------- | ------------------ | ----------------------------- |
| 00  | Окружение     | `/00-env`          | `prj_docs/00-report.md`       |
| 01a | UI-кит        | `/01a-ui-kit`      | `prj_docs/01a-ui-toolkit.md`  |
| 01b | Storybook     | `/01b-storybook`   | `prj_docs/01b-storybook.md`   |
| 02  | QA Storybook  | `/02-qa-storybook` | `prj_docs/02-qa-storybook.md` |
| 03  | Приложение    | `/03-app`          | `prj_docs/03-app.md`          |
| 04a | Тест-дизайн   | `/04a-qa-prep`     | `prj_docs/04a-test-design.md` |
| 04b | Прогон тестов | `/04b-qa-run`      | `prj_docs/04b-qa-run.md`      |

Команды запускаются в opencode. Команда работает только со своим этапом и останавливается после отчёта.

Что запускает этап:

| Этап | Задачи                                              |
| ---- | --------------------------------------------------- |
| 00   | `npx turbo run env:build`, `npm run verify`         |
| 01a  | `npm run ui:build`                                  |
| 01b  | `npm run storybook:build`                           |
| 02   | `npm run storybook:test`                            |
| 03   | `npm run app:build`                                 |
| 04a  | `npm run build:test:unit`, `npm run build:test:e2e` |
| 04b  | `npm run test:unit:app`, `npm run test:e2e:app`     |

### Переход к следующему этапу

Посмотреть, какие отчёты уже есть:

```bash
npm run stage:status
```

Проверить, что для этапа готовы отчёты предыдущих этапов и обязательные файлы:

```bash
npm run stage:check 01a
```

Если проверка прошла, запускай следующий этап. Переход к следующему этапу — это твой запуск следующей команды.

Отчёт — живой документ. Его можно дополнять и править после просмотра. `stage:status` и `stage:check` не следят за изменениями содержимого.

### Защита от лишней работы агента

- Каждая команда начинается с `npm run stage:check <id>`.
- Проверка смотрит отчёты предыдущих этапов и обязательные файлы текущего.
- Одна команда — один этап.
- Отчёт пишется по фиксированному пути.
- Следующий этап запускает человек.

### Как работает Turbo

Turbo описывает независимые задачи. У каждой свой `dependsOn`.

| Задача            | Зависимости                             | Outputs                                   |
| ----------------- | --------------------------------------- | ----------------------------------------- |
| `//#env:build`    | `//#env:check`, `//#env:lint`           | `[]`, `cache: false`                      |
| `tokens:build`    | `lint`, `typecheck`                     | `[]`                                      |
| `ui:build`        | `lint`, `typecheck`, `tokens:build`     | `[]`                                      |
| `storybook:build` | `lint`, `typecheck`, `ui:build`         | `storybook-static/**`                     |
| `app:build`       | `lint`, `typecheck`, `knip`, `ui:build` | `dist/**`                                 |
| `test:coverage`   | `lint`, `typecheck`                     | `coverage/**`                             |
| `mutation`        | `lint`, `typecheck`                     | `reports/mutation/**`                     |
| `build:test:unit` | `test:coverage`, `mutation`             | `[]`                                      |
| `test:unit:app`   | `build:test:unit`                       | `reports/unit/**`                         |
| `build:test:e2e`  | `lint`, `typecheck`                     | `[]`                                      |
| `test:e2e:app`    | `app:build`, `build:test:e2e`           | `playwright-report/**`, `test-results/**` |
| `storybook:test`  | `storybook:build`                       | `playwright-report/**`, `test-results/**` |
| `lint`            | —                                       | `[]`                                      |
| `typecheck`       | `transit`                               | `[]`                                      |
| `knip`            | —                                       | `[]`                                      |
| `format:check`    | —                                       | `[]`                                      |
| `dev`             | —                                       | `cache: false`, `persistent: true`        |

`npm run verify` запускает `lint`, `typecheck`, `format:check`.
`npm run build` запускает `app:build` и `storybook:build`.
`npm run build:test:unit` запускает coverage и mutation.
`npm run test:unit:app` прогоняет unit-тесты.
`npm run build:test:e2e` проверяет E2E-тесты.
`npm run test:e2e:app` прогоняет E2E-тесты.
`npm run test` запускает unit и E2E.
`ui:build` и `tokens:build` — JIT-проверки, поэтому их `outputs` пустые.

Задачи независимы: `app:build`, `ui:build` и `storybook:build` идут по своим графам.
`outputs` — файлы, которые Turbo кладёт в кэш. Пустой `outputs` означает кэширование только логов.

Между этапами нет `dependsOn`: этапы запускает человек.

### Графы задач

#### Окружение

```text
//#env:check --+
               +--> //#env:build
//#env:lint  --+
```

#### Токены и UI-кит

```text
lint ------+------------------+
           |                  |
typecheck -+--> tokens:build -+--> ui:build
```

#### Приложение

```text
lint ------+
typecheck -+-------------------+
knip ------+                   +--> app:build
ui:build ----------------------+
```

#### Storybook

```text
lint ------+-------------------+
typecheck -+                   +--> storybook:build --> storybook:test
ui:build ----------------------+
```

#### Unit-тесты

```text
lint ------+
typecheck -+--> test:coverage --+
           |                     +--> build:test:unit --> test:unit:app
           +--> mutation --------+
```

#### E2E-тесты

```text
lint ------+
typecheck -+--> build:test:e2e --+
                                 +--> test:e2e:app
app:build -----------------------+
```

#### Служебные задачи

```text
typecheck --> transit --> ^transit

lint          независимая
knip          независимая
format:check  независимая
dev           persistent, cache: false
```

### Полный прогон

Одна команда для человека или CI:

```bash
npx turbo run \
  '//#env:build' \
  '@repo/ui#ui:build' \
  '@repo/web#app:build' \
  '@repo/storybook#storybook:build' \
  '@repo/storybook#storybook:test' \
  '@repo/web#build:test:unit' \
  '@repo/web#test:unit:app' \
  '@repo/web#build:test:e2e' \
  '@repo/web#test:e2e:app'
```

Команда запускает все задачи и их зависимости. Для агентов оставлены точечные команды этапов: каждая запускает только свою задачу. Полный прогон удобен человеку и CI.

## Как его переиспользовать

Шаблон рассчитан на один проект. Для нового клиента создаётся новый репозиторий, а не новая папка в старом.

### Вариант 1. GitHub Template

1. Запушь `turbo-starter` в GitHub.
2. Открой репозиторий → Settings → Template repository.
3. Для нового проекта нажми «Use this template» → Create a new repository.

### Вариант 2. create-turbo

```bash
npx create-turbo@latest -e https://github.com/<ты>/turbo-starter clinic-dental
```

### Вариант 3. Копирование

```bash
cp -r turbo-starter clinic-dental
cd clinic-dental
rm -rf .git
git init
npm install
```

### Чек-лист нового проекта

1. Переименуй `name` в корневом `package.json`.
2. Экспортируй `FIGMA_TOKEN` и `FIGMA_FILE_KEY` перед запуском opencode.
3. Запусти `npx turbo run env:build` и `npm run verify`.
4. Выполни этап `/00-env` и заполни контракт проекта.
5. Дальше иди по этапам.

Не складывай проекты разных клиентов в один репозиторий: у них разные Figma, стили, деплой и доступы. Общий шаблон хранит процесс, а не дизайн.

## Как донастраивать отдельные этапы

### Пример 1. Добавить проверку в существующий этап

Например, добавить `npm audit` в этап 04b.

1. Добавь скрипт в `apps/web/package.json`:

```json
{
  "scripts": {
    "audit": "npm audit --audit-level=high"
  }
}
```

2. Добавь задачу в `turbo.json`:

```json
{
  "tasks": {
    "audit": {
      "cache": false,
      "outputs": []
    }
  }
}
```

3. Добавь шаг в `.opencode/command/04b-qa-run.md`:

```md
5. Запусти `npm run audit`.
```

4. Разреши команду QA-агенту в `.opencode/agent/qa.md`:

```yaml
'*audit*': allow
```

5. Добавь гейт в `prj_docs/quality-passport.md`.

Отчёт и путь этапа менять не нужно: этап остаётся тем же.

### Пример 2. Добавить новый этап

Например, этап `05-deploy`.

1. Добавь этап в `package_scripts/stage-lib.mjs` в нужное место:

```js
{
  id: '05',
  title: 'Деплой',
  owner: 'setup',
  command: '/05-deploy',
  report: 'prj_docs/05-deploy.md',
  requires: ['prj_docs/04b-qa-run.md'],
}
```

2. Создай `.opencode/command/05-deploy.md` с frontmatter:

```md
---
description: Этап 05. Деплой
agent: setup
---

1. Запусти `npm run stage:check 05`.
2. Запусти `npm run deploy`.
3. Заполни `prj_docs/05-deploy.md`.
4. Остановись. Следующий этап запускает человек.
```

3. Добавь скрипт `deploy` в корневой `package.json`.

4. Разреши команду агенту в `.opencode/agent/setup.md`.

5. Проверь:

```bash
npm run stage:status
```

Новый этап появится в цепочке. Проверка потребует отчёт этапа 04b.

### Пример 3. Разделить этап на два

Например, разделить 01a на токены и компоненты.

1. В `package_scripts/stage-lib.mjs` замени один этап на два:

```js
{
  id: '01a',
  title: 'Токены',
  owner: 'dev',
  command: '/01a-tokens',
  report: 'prj_docs/01a-tokens.md',
  requires: ['prj_docs/00-project-contract.md'],
},
{
  id: '01b',
  title: 'Компоненты',
  owner: 'dev',
  command: '/01b-components',
  report: 'prj_docs/01b-components.md',
  requires: ['prj_design/token-plan.md'],
}
```

2. Создай две команды в `.opencode/command/`.

3. Обнови `requires` у следующих этапов и таблицу в `AGENTS.md`.

4. Проверь:

```bash
npm run stage:status
```

Старые отчёты можно оставить как историю. Проверка новых этапов будет смотреть на новые пути.

## Что сознательно не входит

- Публикация UI-кита в npm. Добавляй `tsup` и Changesets, когда появится внешний потребитель.
- Деплой. Добавляется отдельным этапом, как в примере 2.
- Визуальная регрессия. Добавляется в этап 02 или 04b.
- Генерация кода из Figma через MCP. Этап 01a работает через REST API.

## Частые проблемы

- `npm: command not found` — установи Node.js LTS, npm идёт вместе с ним.
- Turbo не видит пакеты — проверь `workspaces` в корневом `package.json` и `name` в пакетах.
- Playwright не находит браузер — выполни `npm run browsers:install`.
- `stage:check` пишет «нет отчёта» или «нет файла» — выполни предыдущий этап или проверь путь.
- `stage:status` показывает «нет отчёта» — отчёт ещё не создан.
- Storybook не видит stories — проверь пути в `apps/storybook/.storybook/main.ts`.
- Тесты и сборки идут медленно — проект лежит на Windows-диске (`/mnt/c`). Для скорости перенеси его в Linux-раздел, например `~/projects`.

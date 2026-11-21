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
├─ app_design/        сырьё и планы из Figma
├─ agent_report/      отчёты этапов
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
npm run storybook
npm run verify
npm run test:unit
npm run test:e2e
npm run storybook:build
npm run storybook:test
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

| id  | Этап          | Команда            | Отчёт                             |
| --- | ------------- | ------------------ | --------------------------------- |
| 00  | Окружение     | `/00-env`          | `agent_report/00-report.md`       |
| 01a | UI-кит        | `/01a-ui-kit`      | `agent_report/01a-ui-toolkit.md`  |
| 01b | Storybook     | `/01b-storybook`   | `agent_report/01b-storybook.md`   |
| 02  | QA Storybook  | `/02-qa-storybook` | `agent_report/02-qa-storybook.md` |
| 03  | Приложение    | `/03-app`          | `agent_report/03-app.md`          |
| 04a | Тест-дизайн   | `/04a-qa-prep`     | `agent_report/04a-test-design.md` |
| 04b | Прогон тестов | `/04b-qa-run`      | `agent_report/04b-qa-run.md`      |

Команды запускаются в opencode. Команда работает только со своим этапом и останавливается после отчёта.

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

Turbo запускает задачи внутри этапа. Он не управляет этапами.

| Задача            | Что делает                      | Кэш                                  |
| ----------------- | ------------------------------- | ------------------------------------ |
| `build`           | собирает приложение и Storybook | да, `dist/**`, `storybook-static/**` |
| `storybook:build` | собирает витрину                | да, `storybook-static/**`            |
| `storybook:test`  | гоняет smoke-тесты Storybook    | да                                   |
| `test:unit`       | unit-тесты                      | да, `coverage/**`                    |
| `test:e2e`        | E2E-тесты                       | да                                   |
| `lint`            | ESLint                          | нет                                  |
| `typecheck`       | TypeScript                      | нет                                  |
| `format:check`    | Prettier                        | нет                                  |
| `dev`             | dev-серверы                     | нет                                  |

`npm run verify` запускает `lint`, `typecheck`, `format:check` и `build` через Turbo.

Между этапами нет `dependsOn`: этапы запускает человек. Зависимости есть только внутри этапа.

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
3. Запусти `npm run env:check` и `npm run verify`.
4. Выполни этап `/00-env` и заполни контракт проекта.
5. Дальше иди по этапам.

Не складывай проекты разных клиентов в один репозиторий: у них разные Figma, стили, деплой и доступы. Общий шаблон хранит процесс, а не дизайн.

## Как донастраивать отдельные этапы

### Пример 1. Добавить проверку в существующий этап

Например, добавить `knip` в этап 04b.

1. Установи зависимость и скрипт в `apps/web/package.json`:

```json
{
  "scripts": {
    "knip": "knip"
  }
}
```

2. Добавь задачу в `turbo.json`:

```json
{
  "tasks": {
    "knip": {
      "cache": false
    }
  }
}
```

3. Добавь шаг в `.opencode/command/04b-qa-run.md`:

```md
3. Запусти `npx turbo run knip`.
```

4. Разреши команду QA-агенту в `.opencode/agent/qa.md`:

```yaml
'*knip*': allow
```

5. Добавь гейт в `agent_report/quality-passport.md`.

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
  report: 'agent_report/05-deploy.md',
  requires: ['agent_report/04b-qa-run.md'],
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
3. Заполни `agent_report/05-deploy.md`.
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
  report: 'agent_report/01a-tokens.md',
  requires: ['agent_report/00-project-contract.md'],
},
{
  id: '01b',
  title: 'Компоненты',
  owner: 'dev',
  command: '/01b-components',
  report: 'agent_report/01b-components.md',
  requires: ['app_design/token-plan.md'],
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

# turbo-starter

Шаблон репозитория для одного проекта: приложение, UI-кит и Storybook. Процесс разбит на этапы, каждый этап запускает и принимает человек.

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
├─ design/            сырьё и планы из Figma
├─ stages/            отчёты этапов и approvals.json
├─ tools/             страж, подтверждения, проверки
├─ turbo.json
└─ package.json
```

## Требования

- Node.js >= 22.12
- pnpm >= 12
- git

## Быстрый старт

```bash
corepack enable
pnpm install
pnpm env:check
pnpm dev
```

- приложение: http://localhost:5173
- Storybook: http://localhost:6006

Отдельные команды:

```bash
pnpm storybook
pnpm verify
pnpm test:unit
pnpm test:e2e
pnpm storybook:build
pnpm storybook:test
```

Перед E2E один раз установи браузер:

```bash
pnpm browsers:install
```

Для Figma экспортируй переменные в терминале до запуска opencode:

```bash
export FIGMA_TOKEN=...
export FIGMA_FILE_KEY=...
opencode
```

Проверка: `pnpm figma:check`. Если opencode уже запущен, перезапусти его: окружение наследуется при старте.

## Как этим управлять

### Этапы

| id  | Этап          | Команда            | Отчёт                       |
| --- | ------------- | ------------------ | --------------------------- |
| 00  | Окружение     | `/00-env`          | `stages/00-report.md`       |
| 01a | UI-кит        | `/01a-ui-kit`      | `stages/01a-ui-toolkit.md`  |
| 01b | Storybook     | `/01b-storybook`   | `stages/01b-storybook.md`   |
| 02  | QA Storybook  | `/02-qa-storybook` | `stages/02-qa-storybook.md` |
| 03  | Приложение    | `/03-app`          | `stages/03-app.md`          |
| 04a | Тест-дизайн   | `/04a-qa-prep`     | `stages/04a-test-design.md` |
| 04b | Прогон тестов | `/04b-qa-run`      | `stages/04b-qa-run.md`      |

Команды запускаются в opencode. Команда работает только со своим этапом и останавливается после отчёта.

### Подтверждение

Посмотреть состояние:

```bash
pnpm stage:status
```

Подтвердить этап после проверки отчёта:

```bash
pnpm stage:approve 01a
```

Сбросить подтверждения с этапа и позже, если переделываешь работу:

```bash
pnpm stage:reset 01a
```

`stage:approve` записывает SHA-256 отчёта. Если отчёт изменить после подтверждения, `stage:status` покажет `устарел`, а `stage:guard` не пустит следующий этап.

Агенты не могут запускать `stage:approve` и `stage:reset` и не могут менять `stages/approvals.json`. Подтверждает только человек.

### Защита от лишней работы агента

- Каждая команда начинается с `pnpm stage:guard <id>`.
- Страж проверяет все предыдущие подтверждения и хеши отчётов.
- Без подтверждения следующий этап не стартует.
- Одна команда — один этап.
- Отчёт пишется по фиксированному пути.

### Как работает Turbo

Turbo запускает задачи внутри этапа. Он не управляет этапами и не заменяет подтверждение.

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

`pnpm verify` запускает `lint`, `typecheck`, `format:check` и `build` через Turbo.

Между этапами нет `dependsOn`: иначе Turbo сам потащил бы следующий этап. Зависимости есть только внутри этапа.

## Как его переиспользовать

Шаблон рассчитан на один проект. Для нового клиента создаётся новый репозиторий, а не новая папка в старом.

### Вариант 1. GitHub Template

1. Запушь `turbo-starter` в GitHub.
2. Открой репозиторий → Settings → Template repository.
3. Для нового проекта нажми «Use this template» → Create a new repository.

### Вариант 2. create-turbo

```bash
pnpm dlx create-turbo@latest -e https://github.com/<ты>/turbo-starter clinic-dental
```

### Вариант 3. Копирование

```bash
cp -r turbo-starter clinic-dental
cd clinic-dental
rm -rf .git
git init
pnpm install
```

### Чек-лист нового проекта

1. Переименуй `name` в корневом `package.json`.
2. Экспортируй `FIGMA_TOKEN` и `FIGMA_FILE_KEY` перед запуском opencode.
3. Запусти `pnpm env:check` и `pnpm verify`.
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
3. Запусти `pnpm turbo run knip`.
```

4. Разреши команду QA-агенту в `.opencode/agent/qa.md`:

```yaml
'*knip*': allow
```

5. Добавь гейт в `stages/quality-passport.md`.

Отчёт и путь подтверждения менять не нужно: этап остаётся тем же.

### Пример 2. Добавить новый этап

Например, этап `05-deploy`.

1. Добавь этап в `tools/stages.mjs` в нужное место:

```js
{
  id: '05',
  title: 'Деплой',
  owner: 'setup',
  command: '/05-deploy',
  report: 'stages/05-deploy.md',
  requires: ['stages/04b-qa-run.md'],
}
```

2. Создай `.opencode/command/05-deploy.md` с frontmatter:

```md
---
description: Этап 05. Деплой
agent: setup
---

1. Запусти `pnpm stage:guard 05`.
2. Запусти `pnpm deploy`.
3. Заполни `stages/05-deploy.md`.
4. Остановись. Подтверждение этапа — за человеком.
```

3. Добавь скрипт `deploy` в корневой `package.json`.

4. Разреши команду агенту в `.opencode/agent/setup.md`.

5. Проверь:

```bash
pnpm stage:status
```

Новый этап появится в цепочке. Страж автоматически потребует подтверждение этапа 04b.

### Пример 3. Разделить этап на два

Например, разделить 01a на токены и компоненты.

1. В `tools/stages.mjs` замени один этап на два:

```js
{
  id: '01a',
  title: 'Токены',
  owner: 'dev',
  command: '/01a-tokens',
  report: 'stages/01a-tokens.md',
  requires: ['stages/00-project-contract.md'],
},
{
  id: '01b',
  title: 'Компоненты',
  owner: 'dev',
  command: '/01b-components',
  report: 'stages/01b-components.md',
  requires: ['design/token-plan.md'],
}
```

2. Создай две команды в `.opencode/command/`.

3. Обнови `requires` у следующих этапов и таблицу в `AGENTS.md`.

4. Сбрось старые подтверждения:

```bash
pnpm stage:reset 01a
```

Старые отчёты можно оставить как историю, но подтверждения старых id больше не действуют.

## Что сознательно не входит

- Публикация UI-кита в npm. Добавляй `tsup` и Changesets, когда появится внешний потребитель.
- Деплой. Добавляется отдельным этапом, как в примере 2.
- Визуальная регрессия. Добавляется в этап 02 или 04b.
- Генерация кода из Figma через MCP. Этап 01a работает через REST API.

## Частые проблемы

- `pnpm: command not found` — выполни `corepack enable`.
- Playwright не находит браузер — выполни `pnpm browsers:install`.
- `stage:guard` пишет «не подтверждён» — проверь отчёт и выполни `pnpm stage:approve <id>`.
- `stage:status` пишет «устарел» — отчёт изменили после подтверждения. Переподтверди или сбрось цепочку.
- Storybook не видит stories — проверь пути в `apps/storybook/.storybook/main.ts`.
- Тесты и сборки идут медленно — проект лежит на Windows-диске (`/mnt/c`). Для скорости перенеси его в Linux-раздел, например `~/projects`.

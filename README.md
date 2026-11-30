# turbo-starter

Шаблон одного проекта: design-agnostic base, UI-кит, приложение и Storybook. Этапы запускает человек; агент работает только в рамках своей команды.

## Требования

- Linux или WSL2.
- Node.js >= 24.15.
- npm 11.x.
- git.

Версия Node закреплена в `.nvmrc`.

Chromium для Playwright устанавливается через `setup.sh`. Ручная установка нужна только как fallback.

## Установка

```bash
git clone <repo>
cd <repo>
./setup.sh
```

`setup.sh` выполняет:

- проверку Linux/WSL2, Node, npm, git и npx;
- перенос репозитория с 9p (`/mnt/c`) на ext4, если это WSL;
- `npm install`;
- установку Chromium;
- R1: целостность установки;
- R2: совместимость версий;
- R3: проверку конфигов;
- R4: typecheck, сборку приложения и Storybook.

Скрипт запускает человек. Ошибка на любом шаге останавливает установку.

## Быстрый старт

```bash
npm run dev
```

- приложение: http://localhost:5173
- Storybook: http://localhost:6006

Для работы с Figma экспортируй токен до запуска opencode:

```bash
export FIGMA_TOKEN=...
opencode
```

`FIGMA_FILE_KEY` передай в чат при запуске `/01a-ui-kit`.

## Структура

```text
turbo-starter/
├─ .opencode/
│  ├─ agent/              dev, qa
│  ├─ command/            команды этапов
│  └─ skills/             access, figma-rest-ui-kit
├─ apps/
│  ├─ web/                приложение React + Vite
│  └─ storybook/          витрина
├─ packages/
│  ├─ ui/                 shadcn/ui, Tailwind, Base UI
│  ├─ tokens/             токены
│  ├─ eslint-config/
│  └─ typescript-config/
├─ prj_design/            сырьё и планы
├─ prj_docs/              отчёты этапов
├─ turbo_scripts/         скрипты Turbo-задач
├─ setup.sh
├─ AGENTS.md
├─ turbo.json
└─ package.json
```

Пакеты объявлены в `package.json` → `workspaces`. В `packages/` лежат переиспользуемые пакеты и конфиги.

## Base

Base — окружение без дизайн-контента: workspace, задачи, конфиги, пакеты `tokens` и `ui`, нейтральный app shell и Storybook.

`packages/ui` содержит инфраструктуру shadcn/ui: `components.json`, `cn()`, Tailwind v4, CSS-переменные и Base UI. Готовых компонентов и stories нет.

Storybook всегда присутствует в workspace. Этапы `/07-storybook` и `/08-qa-storybook` опциональны: приложение работает без их запуска. При этом Storybook участвует в проверках `setup.sh`.

## Команды

| Команда | Что делает |
| --- | --- |
| `./setup.sh` | Установка, проверки и Chromium |
| `npm run dev` | Запускает приложение и Storybook |
| `npm run app:build` | Собирает приложение |
| `npm run ui:check` | Проверяет UI-кит на этапе 01a |
| `npm run storybook:build` | Собирает Storybook |
| `npm run storybook:test` | Прогоняет тесты Storybook |
| `npm run verify` | Запускает lint и typecheck |
| `npm run test` | Запускает unit и E2E |

Алиасы в `package.json` предназначены для человека. Агенты запускают Turbo-задачи напрямую по `AGENTS.md`.

## Этапы

| Этап | Команда | Отчёт |
| --- | --- | --- |
| 01a UI-кит | `/01a-ui-kit` | `prj_docs/prj_passport.md` |
| 07 Storybook | `/07-storybook` | `prj_docs/prj_passport.md` |
| 08 QA Storybook | `/08-qa-storybook` | `prj_docs/qa_passport.md` |
| 03 Приложение | `/03-app` | `prj_docs/prj_passport.md` |
| 04a Тест-дизайн | `/04a-qa-prep` | `prj_docs/qa_passport.md` |
| 04b Прогон тестов | `/04b-qa-run` | `prj_docs/qa_passport.md` |

07 и 08 необязательны. Остальные этапы идут по порядку. Команда этапа работает только со своей зоной и завершается отчётом.

Детали этапов лежат в `.opencode/command/`. Схема агентов и задач — в `AGENTS.md`.

## Turbo

`turbo.json` — источник графа задач. Корневые npm-скрипты — алиасы для человека.

- `//#check:figma-token` проверяет `FIGMA_TOKEN`; `//#figma:pull` загружает Figma по `FIGMA_FILE_KEY` и использует тот же токен. Обе задачи запускаются на этапе `/01a-ui-kit`.
- `//#prj:check:inventory2kit-plan` — data-гейт 01a: Ajv-схемы и проверка перехода `inventory.json → kit-plan.json`.
- `//#prj:check:kit-plan2assets` — data-гейт 01a: проверка `kit-plan.json → asset-manifest.json` и реальных файлов в `packages/ui/src/assets`.
- `app:build` зависит от `lint`, `typecheck`, `knip`.
- `storybook:build` зависит от `lint`, `typecheck`, `@repo/tokens#tokens:build`.
- `ui:check` — гейт 01a: `lint`, `typecheck`, Stylelint, `publint`, `knip`, компиляция Tailwind и проверки токенов.
- Тестовые задачи строятся вокруг `test:coverage`, `mutation`, `app:build` и `storybook:build`.

`setup.sh` проверяет базу через workspace-скрипты, без Turbo. Полный граф и outputs смотри в `turbo.json`.

## Расширение

Новая проверка: добавь CLI или скрипт в `turbo_scripts`, задачу в `turbo.json`, npm-команду в пакет и шаг в команду этапа.

Новый этап: добавь команду в `.opencode/command/`, задачу в `turbo.json`, npm-команду в `package.json` и разрешение агенту. Обнови схему в `AGENTS.md`.

Один репозиторий — один проект. Не складывай проекты разных клиентов в один workspace.

## Переиспользование

- GitHub Template: включи Template repository и создай новый репозиторий.
- Копирование: скопируй репозиторий, удали `.git`, выполни `git init` и `./setup.sh`.
- После создания проекта переименуй `name` в корневом `package.json`.

## Что не входит

- Публикация UI-кита в npm.
- Деплой.
- Визуальная регрессия.
- Генерация кода из Figma через MCP.
- Полный набор shadcn-компонентов.

## Частые проблемы

- `setup.sh` упал — прочитай последнюю ошибку: скрипт указывает конкретный этап R1–R4.
- Playwright не находит браузер — `npx playwright install chromium`.
- Storybook не видит stories — проверь пути в `apps/storybook/.storybook/main.ts`.
- shadcn CLI не видит `components.json` — запускай его из `packages/ui`.
- Tailwind-классы не применяются — проверь `@tailwindcss/vite` и импорт `@repo/ui/styles.css`.
- Проект на `/mnt/c` работает медленно — `setup.sh` переносит его на ext4 автоматически.

# turbo-starter

Шаблон репозитория для одного проекта: среда, UI-кит, приложение и опциональная витрина Storybook. Процесс разбит на команды. Каждый шаг запускает человек, он же решает, когда переходить к следующему.

## Что внутри

```text
turbo-starter/
├─ .opencode/
│  ├─ agent/          dev, qa
│  ├─ command/        команды этапов
│  └─ skills/         методики (figma-rest-ui-kit)
├─ apps/
│  ├─ web/            приложение на React + Vite
│  └─ storybook/      витрина (опционально)
├─ packages/
│  ├─ ui/             библиотека компонентов на shadcn/ui + Tailwind
│  ├─ tokens/         токены из Figma/сайта
│  ├─ eslint-config/  общий ESLint
│  └─ typescript-config/
├─ prj_design/        сырьё и планы из Figma/сайта
├─ prj_docs/          отчёты этапов
├─ turbo.json
└─ package.json
```

Пакеты объявлены в `package.json` → `workspaces`. В `packages/` только переиспользуемые пакеты и конфиги.

## Base

Base — design-agnostic окружение. В него входят workspace, задачи, конфиги, пакеты `tokens` и `ui` без дизайн-контента, нейтральный app shell и опциональный shell Storybook.

`packages/ui` уже содержит инфраструктуру shadcn/ui: `components.json`, `cn()`, Tailwind v4, CSS-переменные и Base UI. Готовых компонентов нет: нейтральная тема — fallback, а компоненты добавляются командами UI-кита по мере необходимости.

Состав base ограничен инфраструктурой. Дизайн, компоненты, stories и экраны подключаются отдельными командами.

Установка выполняется человеком:

```bash
git clone <repo>
cd <repo>
npm install
```

Для Figma экспортируй `FIGMA_TOKEN` перед запуском opencode. `FIGMA_FILE_KEY` передай в чат при запуске `/01a-ui-kit`.

Базовая проверка — `npm run base:check` (UI-кит, приложение и Storybook).

## Требования

- Node.js >= 22.13
- npm 10.x (идёт вместе с Node.js)
- git
- Chromium для Playwright: `npx playwright install chromium` (для этапов 08 и 04)

## Быстрый старт

```bash
npm install
npm run dev
```

- приложение: http://localhost:5173
- Storybook: http://localhost:6006

`npm install` выполняет человек до этапа 01a. Агент эту команду не запускает.

Перед этапами 08 и 04 один раз установи Chromium: `npx playwright install chromium`.

Отдельные команды:

```bash
npm run base:check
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

Это алиасы для человека. Агенты вызывают Turbo-задачи напрямую по `AGENTS.md`.

Перед E2E и Storybook-тестами браузер должен быть установлен. Если он пропал, выполни:

```bash
npx playwright install chromium
```

Для Figma экспортируй `FIGMA_TOKEN` перед запуском opencode:

```bash
export FIGMA_TOKEN=...
opencode
```

`FIGMA_FILE_KEY` передай в чат вместе с командой:

```text
/01a-ui-kit FIGMA_FILE_KEY=...
```

01a проверит наличие `FIGMA_TOKEN` и запросит `FIGMA_FILE_KEY` при отсутствии.

## Как этим управлять

### Этапы

| id  | Этап          | Команда            | Отчёт                      |
| --- | ------------- | ------------------ | -------------------------- |
| 01a | UI-кит        | `/01a-ui-kit`      | `prj_docs/prj_passport.md` |
| 07  | Storybook (опционально) | `/07-storybook` | `prj_docs/prj_passport.md` |
| 08  | QA Storybook (опционально) | `/08-qa-storybook` | `prj_docs/qa_passport.md` |
| 03  | Приложение    | `/03-app`          | `prj_docs/prj_passport.md` |
| 04a | Тест-дизайн   | `/04a-qa-prep`     | `prj_docs/qa_passport.md`  |
| 04b | Прогон тестов | `/04b-qa-run`      | `prj_docs/qa_passport.md`  |

`prj_docs/prj_passport.md` создаёт 01a, если его нет. 01a пишет только паспорт.

Команды запускаются в opencode. Команда работает только со своим этапом и останавливается после отчёта.

Что запускает этап:

| Этап | Задачи                                                                 |
| ---- | ---------------------------------------------------------------------- |
| 01a  | `npx turbo run //#figma:fetch @repo/ui#ui:build`                       |
| 07   | `npx turbo run @repo/storybook#storybook:build`                        |
| 08   | `npx turbo run @repo/storybook#storybook:test`                         |
| 03   | `npx turbo run @repo/web#app:build`                                    |
| 04a  | `npx turbo run @repo/web#build:test:unit @repo/web#build:test:e2e`     |
| 04b  | `npx turbo run @repo/web#test:unit:app @repo/web#test:e2e:app`         |

### Переход к следующему этапу

Перед этапом проверь файлы, перечисленные в его команде. Если чего-то нет — выполни предыдущий этап.

07 и 08 — опциональные команды витрины. Приложение 03 стартует после UI-кита и работает без Storybook.

Переход к следующему этапу — это твой запуск следующей команды.

Отчёт — живой документ. Его можно дополнять и править после просмотра. Отчёты лежат в `prj_docs`.

### Защита от лишней работы агента

- Команда этапа перечисляет файлы для проверки.
- Одна команда — один этап.
- Отчёт пишется по фиксированному пути.
- Следующий этап запускает человек.

### Как работает Turbo

Turbo описывает независимые задачи. У каждой свой `dependsOn`.

| Задача            | Зависимости                                      | Outputs                                   |
| ----------------- | ------------------------------------------------ | ----------------------------------------- |
| `//#figma:fetch`  | —                                                | `[]`                                      |
| `tokens:build`    | `lint`, `typecheck`                              | `[]`                                      |
| `ui:build`        | `lint`, `typecheck`, `css:check`, `exports:check`, `tailwind:check`, `design:check`, `@repo/tokens#tokens:build` | `[]` |
| `css:check`       | —                                                | `[]`                                      |
| `exports:check`   | —                                                | `[]`                                      |
| `tailwind:check`  | —                                                | `[]`                                      |
| `design:check`    | —                                                | `[]`                                      |
| `storybook:build` | `lint`, `typecheck`, `ui:build`, `tokens:build`  | `storybook-static/**`                     |
| `app:build`       | `lint`, `typecheck`, `knip`, `ui:build`          | `dist/**`                                 |
| `test:coverage`   | `lint`, `typecheck`                              | `coverage/**`                             |
| `mutation`        | `lint`, `typecheck`                              | `reports/mutation/**`                     |
| `build:test:unit` | `test:coverage`, `mutation`                      | `[]`                                      |
| `test:unit:app`   | `build:test:unit`                                | `reports/unit/**`                         |
| `build:test:e2e`  | `lint`, `typecheck`                              | `[]`                                      |
| `test:e2e:app`    | `app:build`, `build:test:e2e`                    | `playwright-report/**`, `test-results/**` |
| `storybook:test`  | `storybook:build`                                | `playwright-report/**`, `test-results/**` |
| `lint`            | —                                                | `[]`                                      |
| `typecheck`       | —                                                | `[]`                                      |
| `knip`            | —                                                | `[]`                                      |
| `dev`             | —                                                | `cache: false`, `persistent: true`        |

`npm run verify` запускает `lint`, `typecheck`.
`npm run build` запускает `app:build`.
`npm run build:test:unit` запускает coverage и mutation.
`npm run test:unit:app` прогоняет unit-тесты.
`npm run build:test:e2e` проверяет E2E-тесты.
`npm run test:e2e:app` прогоняет E2E-тесты.
`npm run test` запускает unit и E2E.
`ui:build` и `tokens:build` — JIT-проверки, поэтому их `outputs` пустые.
`css:check` не кэшируется: он читает CSS из `@repo/ui` и `@repo/tokens`.
`tailwind:check` компилирует `packages/ui/src/styles.css`.
`design:check` запрещает сырые цвета и px в компонентах UI-кита.
`//#figma:fetch` не кэшируется: сохраняет raw Figma и ассеты.

Задачи независимы: `app:build`, `ui:build` и `storybook:build` идут по своим графам.
`outputs` — файлы, которые Turbo кладёт в кэш. Пустой `outputs` означает кэширование только логов.

Между этапами нет `dependsOn`: этапы запускает человек.

### Графы задач

#### Токены и UI-кит

```text
lint -----------+
typecheck ------+
css:check ------+
exports:check --+--> ui:build (gate)
tailwind:check -+
design:check ---+
tokens:build ---+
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
tokens:build ------------------+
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
lint          независимая
typecheck     независимая
knip          независимая
dev           persistent, cache: false
```

### Полный прогон

Одна команда для человека или CI:

```bash
npx turbo run \
  '@repo/ui#ui:build' \
  '@repo/web#app:build' \
  '@repo/storybook#storybook:build' \
  '@repo/storybook#storybook:test' \
  '@repo/web#build:test:unit' \
  '@repo/web#test:unit:app' \
  '@repo/web#build:test:e2e' \
  '@repo/web#test:e2e:app'
```

Команда запускает все задачи и их зависимости. Storybook-задачи в этом списке опциональны. Для агентов оставлены точечные команды этапов: каждая запускает только свою задачу. Полный прогон удобен человеку и CI.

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
2. Выполни `npm install`.
3. Для этапов 08 и 04 установи Chromium: `npx playwright install chromium`.
4. Экспортируй `FIGMA_TOKEN` перед запуском opencode; `FIGMA_FILE_KEY` передай в чат при запуске `/01a-ui-kit`.
5. Проверь base командой `npm run app:build`.
6. Выполни этап `/01a-ui-kit`. Он создаст `prj_docs/prj_passport.md`, если паспорта ещё нет.
7. Дальше иди по этапам.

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
5. Запусти `npx turbo run @repo/web#audit`.
```

4. QA уже может запускать Turbo-задачи. Добавь гейт в `prj_docs/qa_passport.md`.

Отчёт и путь этапа менять не нужно: этап остаётся тем же.

### Пример 2. Добавить новый этап

Например, этап `05-deploy`.

1. Добавь строку этапа в таблицу `AGENTS.md`.

2. Создай `.opencode/command/05-deploy.md` с frontmatter:

```md
---
description: Этап 05. Деплой
agent: dev
---

1. Проверь файл предыдущего этапа: `prj_docs/qa_passport.md`. Если его нет — остановись.
2. Запусти `npx turbo run deploy`.
3. Заполни `prj_docs/05-deploy.md`.
4. Остановись. Следующий этап запускает человек.
```

3. Добавь задачу `deploy` в `turbo.json` с `cache: false` и скрипт `deploy` в корневой `package.json`.

4. Разреши dev-агенту `*turbo run deploy*`.

5. Проверь, что команда этапа ссылается на `prj_docs/qa_passport.md`.

Новый этап появится в цепочке. Команда проверит `prj_docs/qa_passport.md`.

### Пример 3. Разделить этап на два

Например, разделить 01a на токены и компоненты.

1. Создай две команды в `.opencode/command/`:
   - `/01a-tokens` — проверяет/создаёт `prj_docs/prj_passport.md`, фиксирует дефекты в `prj_docs/01a-tokens_bugs.md`;
   - `/01c-components` — проверяет `prj_docs/prj_passport.md` и `prj_design/token-plan.md`.

2. Обнови команды следующих этапов: они должны читать `prj_docs/prj_passport.md` и новые артефакты.

3. Старые отчёты можно оставить как историю. Проверка новых этапов будет смотреть на новые пути.

## Что сознательно не входит

- Публикация UI-кита в npm. Добавляй `tsup` и Changesets, когда появится внешний потребитель.
- Деплой. Добавляется отдельным этапом, как в примере 2.
- Визуальная регрессия. Добавляется в этап 08 или 04b.
- Генерация кода из Figma через MCP. Этап 01a работает через REST API.
- Полный набор shadcn-компонентов. Base содержит только инфраструктуру; компоненты добавляются точечно командой UI-кита.

## Частые проблемы

- `npm: command not found` — установи Node.js LTS, npm идёт вместе с ним.
- Turbo не видит пакеты — проверь `workspaces` в корневом `package.json` и `name` в пакетах.
- Playwright не находит браузер — выполни `npx playwright install chromium`.
- Нет отчёта — проверь файлы, перечисленные в команде этапа.
- Storybook не видит stories — проверь пути в `apps/storybook/.storybook/main.ts`.
- shadcn CLI не видит `components.json` — запускай его из `packages/ui`.
- Tailwind-классы не применяются — проверь `@tailwindcss/vite` в app/Storybook и импорт `@repo/ui/styles.css`.
- Тесты и сборки идут медленно — проект лежит на Windows-диске (`/mnt/c`). Для скорости перенеси его в Linux-раздел, например `~/projects`.

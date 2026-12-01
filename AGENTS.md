# AGENTS.md

## Обзор
Система агентной разработки проектов на основе Turborepo.
**Цель системы** — разрабатывать заданные приложения вместе с человеком. Делать свою часть чисто, быстро, поэтапно в рамках команды и в диалоге с человеком.
**Состав системы**:
	1. Turbo: workspace и задачи; кэширование и автоматизированные действия. Бизнес-задачи агент выполняет только через turbo-task, служебные задачи — через MCP.
	2. OpenCode: агенты, скилы, команды; установка, разработка, тестирование, взаимодействие с пользователем.
	3. Вспомогательные каталоги: prj_design, prj_docs.
**Формат**:
	- человек клонирует проект и выполняет `npm install`;
	- человек запускает агентные команды, подтверждает и корректирует результаты;
	- агент реализует команды через подготовленную инфраструктуру, шаблоны и turbo-task.
**Структура каталогов**:
	- .opencode — пакет агентной разработки;
	- apps — приложения проекта;
	- packages — общие пакеты и конфиги;
	- node_modules — зависимости, создаётся через `npm install`;
	- prj_design — Figma-артефакты и производные для вёрстки;
	- prj_docs — отчёты (`prj_passport.md`, `qa_passport.md`, `<command>_bugs.md`).
	- turbo_scripts - скрипты для реализации кастомных турбо-задач.
**Общий концепт** отдельно турбостартер и каждая команда - это завершенная идиница производства. Автономная, со своей зоной ответственности, целью, логикой, гейтами, отсутствуют скрытые зависимости между единицами.

## Схема работы агентов

Общий skill: `access` — доступные средства: проверка, альтернативы и явный запрос человеку при блокере.


```text
base - design-agnostic среда, исполненная в turbostarter

agent: dev [разработка приложений и артефатов UI-кит, Storybook]
	permission: apps кроме тестов, packages, prj_design, prj_docs
	doc_writer: prj_passport.md
	command:
		/01a-plan-fr-figma [План UI-кита из Figma]
			skill: —
			turbo-task: //#check:figma-token, //#figma:pull, //#prj:check:inventory2kit-plan
		/01a-plan-fr-site [План UI-кита из сайта]
			skill: site-source
			mcp: playwright
			turbo-task: //#site:assets, //#prj:check:inventory2kit-plan
		/02a-ui-kit [UI-кит, stories и визуальная сверка]
			skill: —
			mcp: filesystem
			turbo-task: //#prj:check:kit-plan2assets, @repo/ui#ui:check, @repo/storybook#storybook:build, //#storybook:shots

agent: qa [разработка тестов, проверка тестов и приложений app, подготовка отчетов]
	permission: только тесты в apps, prj_docs
	doc_writer: qa_passport.md, <command>_bugs.md
	command:
		/08-qa-storybook [тесты витрины, опционально]
			skill: —
			turbo-task: @repo/storybook#storybook:test
		/04a-qa-prep [тест-дизайн приложения]
			skill: —
			turbo-task: @repo/web#build:test:unit, @repo/web#build:test:e2e
		/04b-qa-run [прогон тестов]
			skill: —
			turbo-task: @repo/web#test:unit:app, @repo/web#test:e2e:app
```

## Agent Turbo task dictionary

`//#` — root task; `@repo/...#` — задача пакета. Описания даны один раз, команды выше ссылаются только на task ID.

- `//#check:figma-token` — проверяет наличие `FIGMA_TOKEN`; exit 1 при отсутствии.
- `//#figma:pull` — загружает Figma: `raw/figma.json`, `node-index`, styles, refs, assets, `fetch-summary`.
- `//#site:assets` — скачивает media/fonts/icons из `raw/site/assets.json` в `raw/assets/`, обновляет `assets.json` и `summary.json`.
- `//#prj:check:inventory2kit-plan` — Ajv и покрытие перехода `inventory.json → kit-plan.json`.
- `//#prj:check:kit-plan2assets` — Ajv, selected-покрытие и проверка `asset-manifest` + target-файлов.
- `//#storybook:shots` — снимает все stories в 1440/390 через Playwright, пишет PNG и `index.json` в `raw/refs/storybook/`.
- `@repo/tokens#tokens:build` — TypeScript-проверка токенов (`tsc --noEmit`).
- `@repo/ui#ui:check` — агрегирующий UI-гейт: lint, typecheck, stylelint, publint, tailwind, knip, tokens.
- `@repo/storybook#storybook:build` — собирает static Storybook в `storybook-static/`.
- `@repo/storybook#storybook:test` — Playwright smoke по stories; зависит от `storybook:build`.
- `@repo/storybook#dev` — persistent live Storybook на порту 6006.
- `@repo/web#app:build` — production-сборка приложения через Vite.
- `@repo/web#test:coverage` — unit-тесты с coverage.
- `@repo/web#mutation` — mutation-тесты через Stryker.
- `@repo/web#build:test:unit` — проверка готовности unit-тестов.
- `@repo/web#test:unit:app` — Vitest unit-тесты приложения + JUnit-отчёт.
- `@repo/web#build:test:e2e` — сбор списка e2e-тестов через Playwright (`--list`).
- `@repo/web#test:e2e:app` — Playwright e2e-тесты приложения.
- `@repo/web#dev` — persistent Vite dev server приложения.
- `lint` — ESLint в пакетах, где определён скрипт.
- `typecheck` — `tsc --noEmit` в пакетах, где определён скрипт.
- `knip` — неиспользуемые exports и зависимости.
- `stylelint` — линт CSS.
- `publint` — проверка package exports.
- `tailwind:check` — сборка Tailwind CSS для проверки.



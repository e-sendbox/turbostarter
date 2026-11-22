# AGENTS.md

## Обзор
Система агентной разработки проектов.
**Цель системы** — разрабатывать заданные приложения чисто, быстро, поэтапно по команде пользователя.
**Состав системы**:
	1. Turbo: workspace и задачи; кэширование и автоматизированные действия. Агент выполняет действия только через turbo-task.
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
	- package_scripts — тела turbo-задач;
	- node_modules — зависимости, создаётся через `npm install`;
	- prj_design — Figma-артефакты и производные для вёрстки;
	- prj_docs — отчёты, паспорт качества, README.

## Схема работы агентов

```text
agent: setup [проверка окружения и контракт]
	permission: всё, кроме .opencode, package_scripts, AGENTS.md, node_modules
	command:
		/00-env [окружение и контракт]
			skill: —
			turbo-task: //#env:build, lint, typecheck, format:check

agent: dev [UI-кит, Storybook, приложение]
	permission: apps/**, packages/ui/src, packages/tokens/src, prj_design, prj_docs; запрещены тесты, тестовые конфиги, package.json, package-lock.json
	command:
		/01a-ui-kit [токены и компоненты]
			skill: —
			turbo-task: @repo/ui#ui:build
		/01b-storybook [витрина экранов]
			skill: —
			turbo-task: @repo/storybook#storybook:build
		/03-app [экраны приложения]
			skill: —
			turbo-task: @repo/web#app:build

agent: qa [тесты, дефекты, отчёты]
	permission: tests/**, *.test.*, *.spec.*, vitest.config.*, playwright.config.*, prj_docs/**; запрещены исходники, package.json, package-lock.json
	command:
		/02-qa-storybook [тесты витрины]
			skill: —
			turbo-task: @repo/storybook#storybook:test
		/04a-qa-prep [тест-дизайн приложения]
			skill: —
			turbo-task: @repo/web#build:test:unit, @repo/web#build:test:e2e
		/04b-qa-run [прогон тестов]
			skill: —
			turbo-task: @repo/web#test:unit:app, @repo/web#test:e2e:app
```



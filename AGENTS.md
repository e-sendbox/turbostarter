# AGENTS.md

## Обзор
Система агентной разработки проектов на основе Turborepo.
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
	- prj_docs — отчёты (`prj_passport.md`, `qa_passport.md`, `<command>_bugs.md`).

## Схема работы агентов

```text
agent: dev [разработка приложений и артефатов UI-кит, Storybook]
	permission: apps кроме тестов, packages, prj_design, prj_docs
	doc_writer: prj_passport.md, <command>_bugs.md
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

agent: qa [разработка тестов, проверка тестов и приложений app, подготовка отчетов]
	permission: только тесты в apps, prj_docs
	doc_writer: qa_passport.md, <command>_bugs.md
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



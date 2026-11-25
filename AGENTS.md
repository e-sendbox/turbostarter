# AGENTS.md

## Обзор
Система агентной разработки проектов на основе Turborepo.
**Цель системы** — разрабатывать заданные приложения вместе с человеком. Делать свою часть чисто, быстро, поэтапно в рамках команды и в диалоге с человеком.
**Состав системы**:
	1. Turbo: workspace и задачи; кэширование и автоматизированные действия. Агент выполняет действия только через turbo-task.
	2. OpenCode: агенты, скилы, команды; установка, разработка, тестирование, взаимодействие с пользователем.
	3. Base: Tailwind v4 + shadcn/ui (Base UI) в packages/ui; готовых компонентов нет, только инфраструктура и нейтральная тема.
	4. Вспомогательные каталоги: prj_design, prj_docs.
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
base - design-agnostic среда, исполненная в turbostarter; UI-кит на shadcn/ui + Tailwind, компоненты добавляются этапами

agent: dev [разработка приложений и артефатов UI-кит, Storybook]
	permission: apps кроме тестов, packages, prj_design, prj_docs
	doc_writer: prj_passport.md
	command:
		/01a-ui-kit [UI-кит — чистая библиотека]
			skill: figma-rest-ui-kit
			turbo-task: //#figma:fetch, @repo/ui#ui:build
		/07-storybook [Витрина, опционально]
			skill: —
			turbo-task: @repo/storybook#storybook:build
		/03-app [Приложение и отдельный потребитель UI-кита]
			skill: —
			turbo-task: @repo/web#app:build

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



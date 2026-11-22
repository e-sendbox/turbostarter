---
description: Этап 01a. UI-кит из Figma
agent: dev
---

# Цель

Собрать токены и UI-кит из Figma. Работай только в `packages/tokens`, `packages/ui`, `prj_design` и `prj_docs`.

# Шаги

1. Проверь файлы предыдущего этапа: `prj_docs/00-report.md`, `prj_docs/00-project-contract.md`, `prj_docs/quality-passport.md`. Если чего-то нет — остановись и покажи, чего не хватает.
2. Прочитай `prj_docs/00-project-contract.md` и `prj_docs/quality-passport.md`.
3. Проверь `FIGMA_TOKEN` и `FIGMA_FILE_KEY` в окружении. Если переменные не заданы — остановись и передай человеку инструкцию экспортировать их и перезапустить opencode.
4. Работай с Figma только через REST API: сохрани ответ в `prj_design/raw/figma.json`, ассеты — в `prj_design/raw/assets/`.
5. Заполни `prj_design/inventory.json`: фреймы, тексты, стили, цвета, отступы, компоненты, состояния, изображения.
6. Создай планы: `prj_design/token-plan.md`, `prj_design/asset-plan.md`, `prj_design/component-plan.md`, `prj_design/story-plan.md`.
7. Покажи человеку списки компонентов и историй. Дождись ответа.
8. Собери токены в `packages/tokens/src/tokens.css` и `packages/tokens/src/index.ts`.
9. Собери компоненты в `packages/ui/src`. Stories — рядом с компонентами. Внешний вид — только через токены.
10. Запусти `npx turbo run @repo/ui#ui:build`.
11. Заполни `prj_docs/01a-ui-toolkit.md`.
12. Остановись. Следующий этап запускает человек.

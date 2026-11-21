---
description: Этап 01a. UI-кит из Figma
agent: dev
---

# Цель

Собрать токены и UI-кит из Figma. Работай только в `packages/tokens`, `packages/ui`, `prj_design` и `prj_docs`.

# Шаги

1. Запусти `npm run stage:check 01a`. Если проверка не прошла — остановись и покажи вывод.
2. Прочитай `prj_docs/00-project-contract.md` и `prj_docs/quality-passport.md`.
3. Запусти `npm run figma:check`. Если проверка упала — остановись и передай человеку инструкцию из вывода. Дальше работай только с Figma REST API: сохрани ответ в `prj_design/raw/figma.json`, ассеты — в `prj_design/raw/assets/`.
4. Заполни `prj_design/inventory.json`: фреймы, тексты, стили, цвета, отступы, компоненты, состояния, изображения.
5. Создай планы: `prj_design/token-plan.md`, `prj_design/asset-plan.md`, `prj_design/component-plan.md`, `prj_design/story-plan.md`.
6. Покажи человеку списки компонентов и историй. Дождись ответа.
7. Собери токены в `packages/tokens/src/tokens.css` и `packages/tokens/src/index.ts`.
8. Собери компоненты в `packages/ui/src`. Stories — рядом с компонентами. Внешний вид — только через токены.
9. Запусти `npm run ui:build`.
10. Заполни `prj_docs/01a-ui-toolkit.md`.
11. Остановись. Следующий этап запускает человек.

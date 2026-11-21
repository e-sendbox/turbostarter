---
description: Этап 01a. UI-кит из Figma
agent: dev
---

# Цель

Собрать токены и UI-кит из Figma. Работай только в `packages/tokens`, `packages/ui`, `app_design` и `agent_report`.

# Шаги

1. Запусти `npm run stage:check 01a`. Если проверка не прошла — остановись и покажи вывод.
2. Прочитай `agent_report/00-project-contract.md` и `agent_report/quality-passport.md`.
3. Запусти `npm run figma:check`. Если проверка упала — остановись и передай человеку инструкцию из вывода. Дальше работай только с Figma REST API: сохрани ответ в `app_design/raw/figma.json`, ассеты — в `app_design/raw/assets/`.
4. Заполни `app_design/inventory.json`: фреймы, тексты, стили, цвета, отступы, компоненты, состояния, изображения.
5. Создай планы: `app_design/token-plan.md`, `app_design/asset-plan.md`, `app_design/component-plan.md`, `app_design/story-plan.md`.
6. Покажи человеку списки компонентов и историй. Дождись ответа.
7. Собери токены в `packages/tokens/src/tokens.css` и `packages/tokens/src/index.ts`.
8. Собери компоненты в `packages/ui/src`. Stories — рядом с компонентами. Внешний вид — только через токены.
9. Запусти `npm run verify`.
10. Заполни `agent_report/01a-ui-toolkit.md`.
11. Остановись. Следующий этап запускает человек.

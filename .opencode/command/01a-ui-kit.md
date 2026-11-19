---
description: Этап 01a. UI-кит из Figma
agent: dev
---

# Цель

Собрать токены и UI-кит из Figma. Работай только в `packages/tokens`, `packages/ui`, `design` и `stages`.

# Шаги

1. Запусти `pnpm stage:guard 01a`. Если страж не пропустил — остановись и покажи вывод.
2. Прочитай `stages/00-project-contract.md` и `stages/quality-passport.md`.
3. Запусти `pnpm figma:check`. Если проверка упала — остановись и передай человеку инструкцию из вывода. Дальше работай только с Figma REST API: сохрани ответ в `design/raw/figma.json`, ассеты — в `design/raw/assets/`.
4. Заполни `design/inventory.json`: фреймы, тексты, стили, цвета, отступы, компоненты, состояния, изображения.
5. Создай планы: `design/token-plan.md`, `design/asset-plan.md`, `design/component-plan.md`, `design/story-plan.md`.
6. Покажи человеку списки компонентов и историй. Дождись ответа.
7. Собери токены в `packages/tokens/src/tokens.css` и `packages/tokens/src/index.ts`.
8. Собери компоненты в `packages/ui/src`. Stories — рядом с компонентами. Внешний вид — только через токены.
9. Запусти `pnpm verify`.
10. Заполни `stages/01a-ui-toolkit.md`.
11. Остановись. Подтверждение этапа и запуск следующего этапа — за человеком.

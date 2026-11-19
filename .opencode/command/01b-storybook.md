---
description: Этап 01b. Storybook-витрина
agent: dev
---

# Цель

Собрать витрину страниц и экранов из готового UI-кита. Работай только в `apps/web/src`, `apps/storybook` и `stages`.

# Шаги

1. Запусти `pnpm stage:guard 01b`. Если страж не пропустил — остановись и покажи вывод.
2. Прочитай `design/story-plan.md`, `design/component-plan.md` и `stages/01a-ui-toolkit.md`.
3. Добавь stories экранов в `apps/web/src/*.stories.tsx`. Компоненты бери из `@repo/ui`.
4. Покажи человеку список page-историй. Дождись ответа.
5. Запусти `pnpm storybook:build`.
6. Запусти `pnpm verify`.
7. Заполни `stages/01b-storybook.md`: какие экраны покрыты, какие нет, где смотреть.
8. Остановись. Подтверждение этапа и запуск следующего этапа — за человеком.

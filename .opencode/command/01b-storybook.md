---
description: Этап 01b. Storybook-витрина
agent: dev
---

# Цель

Собрать витрину страниц и экранов из готового UI-кита. Работай только в `apps/web/src`, `apps/storybook` и `agent_report`.

# Шаги

1. Запусти `npm run stage:check 01b`. Если проверка не прошла — остановись и покажи вывод.
2. Прочитай `app_design/story-plan.md`, `app_design/component-plan.md` и `agent_report/01a-ui-toolkit.md`.
3. Добавь stories экранов в `apps/web/src/*.stories.tsx`. Компоненты бери из `@repo/ui`.
4. Покажи человеку список page-историй. Дождись ответа.
5. Запусти `npm run storybook:build`.
6. Запусти `npm run verify`.
7. Заполни `agent_report/01b-storybook.md`: какие экраны покрыты, какие нет, где смотреть.
8. Остановись. Следующий этап запускает человек.

---
description: Этап 01b. Storybook-витрина
agent: dev
---

# Цель

Собрать витрину страниц и экранов из готового UI-кита. Работай только в `apps/web/src`, `apps/storybook` и `prj_docs`.

# Шаги

1. Запусти `npm run stage:check 01b`. Если проверка не прошла — остановись и покажи вывод.
2. Прочитай `prj_design/story-plan.md`, `prj_design/component-plan.md` и `prj_docs/01a-ui-toolkit.md`.
3. Добавь stories экранов в `apps/web/src/*.stories.tsx`. Компоненты бери из `@repo/ui`.
4. Покажи человеку список page-историй. Дождись ответа.
5. Запусти `npm run storybook:build`.
6. Заполни `prj_docs/01b-storybook.md`: какие экраны покрыты, какие нет, где смотреть.
7. Остановись. Следующий этап запускает человек.

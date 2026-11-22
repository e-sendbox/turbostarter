---
description: Этап 01b. Storybook-витрина
agent: dev
---

# Цель

Собрать витрину страниц и экранов из готового UI-кита. Работай только в `apps/web/src`, `apps/storybook` и `prj_docs`.

# Шаги

1. Проверь файлы предыдущего этапа: `prj_docs/01a-ui-toolkit.md`, `prj_design/inventory.json`, `prj_design/token-plan.md`, `prj_design/component-plan.md`, `prj_design/story-plan.md`. Если чего-то нет — остановись и покажи, чего не хватает.
2. Прочитай `prj_design/story-plan.md`, `prj_design/component-plan.md` и `prj_docs/01a-ui-toolkit.md`.
3. Добавь stories экранов в `apps/web/src/*.stories.tsx`. Компоненты бери из `@repo/ui`.
4. Покажи человеку список page-историй. Дождись ответа.
5. Запусти `npx turbo run @repo/storybook#storybook:build`.
6. Заполни `prj_docs/01b-storybook.md`: какие экраны покрыты, какие нет, где смотреть.
7. Остановись. Следующий этап запускает человек.

---
description: Этап 01b. Storybook-витрина
agent: dev
---

# Цель

Собрать витрину страниц и экранов из готового UI-кита. Пиши в `apps/web/src`, `apps/storybook` и `prj_docs`; читай `prj_design`.

# Шаги

1. Проверь `prj_docs/prj_passport.md`, `prj_design/inventory.json`, `prj_design/component-plan.md` и `prj_design/story-plan.md`. Если чего-то нет — остановись и покажи, чего не хватает.
2. Прочитай `prj_docs/prj_passport.md`, `prj_design/story-plan.md` и `prj_design/component-plan.md`.
3. Добавь stories экранов в `apps/web/src/*.stories.tsx`. Компоненты бери из `@repo/ui`.
4. Покажи человеку список page-историй. Дождись ответа.
5. Запусти `npx turbo run @repo/storybook#storybook:build`.
6. Обнови `prj_docs/prj_passport.md`: список экранов и stories, где смотреть, статус гейта `storybook:build`.
7. Обнови баг-репорт QA, если он есть: `prj_docs/02-qa-storybook_bugs.md`. Отметь исправленные дефекты и оставшиеся.
8. Если при сборке витрины найдены свои дефекты, зафиксируй их в `prj_docs/01b-storybook_bugs.md`.
9. Остановись. Следующий этап запускает человек.

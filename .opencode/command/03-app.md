---
description: Этап 03. Приложение
agent: dev
---

# Цель

Собрать экраны приложения из UI-кита. Пиши в `apps/web/src`, `packages/ui` и `prj_docs`; читай `prj_design`, `prj_passport`; `qa_passport` используй при наличии.

# Артефакт и границы

Приложение:
- экраны и маршрутизация;
- данные и состояние;
- пользовательские сценарии;
- тесты приложения.

UI-слой: `@repo/ui`.
Гейт: `app:build`; тесты после подключения.

# Шаги

1. Проверь `prj_docs/prj_passport.md` и `prj_design/component-plan.md`. `prj_docs/qa_passport.md` используй при наличии. Если обязательных файлов нет — остановись и покажи, чего не хватает.
2. Прочитай `prj_docs/prj_passport.md`, `prj_design/component-plan.md`; `prj_docs/qa_passport.md` используй при наличии.
3. Собери экраны и сценарии в `apps/web/src`. Новые визуальные элементы добавляй в `packages/ui` только если они повторяются.
4. Запусти `npx turbo run @repo/web#app:build`.
5. Обнови `prj_docs/prj_passport.md`: готовые экраны, сценарии, статус гейта `app:build`.
6. Обнови баг-репорты QA, если они есть: `prj_docs/08-qa-storybook_bugs.md`, `prj_docs/04a-qa-prep_bugs.md`, `prj_docs/04b-qa-run_bugs.md`. Отметь исправленные дефекты и оставшиеся.
7. Если при сборке приложения найдены свои дефекты, зафиксируй их в `prj_docs/03-app_bugs.md`.
8. Остановись. Следующий этап запускает человек.

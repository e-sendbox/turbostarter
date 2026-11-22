---
description: Этап 01a. UI-кит из Figma
agent: dev
---

# Цель

Собрать токены и UI-кит из Figma. Пиши только в `packages/tokens`, `packages/ui`, `prj_design` и `prj_docs`.

# Шаги

1. Если `prj_docs/prj_passport.md` нет — создай его с разделами: проект, источник дизайна, границы, статусы гейтов. Затем прочитай паспорт.
2. Проверь `FIGMA_TOKEN` и `FIGMA_FILE_KEY` в окружении. Если переменные не заданы — остановись и передай человеку инструкцию экспортировать их и перезапустить opencode.
3. Работай с Figma только через REST API: сохрани ответ в `prj_design/raw/figma.json`, ассеты — в `prj_design/raw/assets/`.
4. Заполни `prj_design/inventory.json`: фреймы, тексты, стили, цвета, отступы, компоненты, состояния, изображения.
5. Создай планы: `prj_design/token-plan.md`, `prj_design/asset-plan.md`, `prj_design/component-plan.md`, `prj_design/story-plan.md`.
6. Покажи человеку списки компонентов и историй. Дождись ответа.
7. Собери токены в `packages/tokens/src/tokens.css` и `packages/tokens/src/index.ts`.
8. Собери компоненты в `packages/ui/src`. Stories — рядом с компонентами. Внешний вид — только через токены.
9. Запусти `npx turbo run @repo/ui#ui:build`.
10. Обнови `prj_docs/prj_passport.md`: токены, компоненты, stories и статус гейта `ui:build`.
11. Если есть дефекты, зафиксируй их в `prj_docs/01a-ui-kit_bugs.md`.
12. Остановись. Следующий этап запускает человек.

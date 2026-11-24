---
description: Этап 08. Тестирование Storybook (опционально)
agent: qa
---

# Цель

Проверить витрину Storybook и зафиксировать дефекты. Работай только в `apps/storybook/tests`, тестовых конфигах и `prj_docs`.

# Шаги

1. Проверь `prj_docs/prj_passport.md`. Если его нет — остановись и покажи, чего не хватает.
2. Прочитай `prj_docs/prj_passport.md`, раздел Storybook: экраны, stories, где смотреть.
3. Составь матрицу «компонент → сценарий → ожидание» в `prj_docs/qa_passport.md`.
4. Покажи матрицу человеку. Дождись ответа.
5. Запусти `npx turbo run @repo/storybook#storybook:test`.
6. Зафиксируй дефекты в `prj_docs/08-qa-storybook_bugs.md`: шаги, ожидание, факт, severity, статус.
7. Обнови `prj_docs/qa_passport.md`: что проверено, что упало, что осталось, статус гейта `storybook:test`.
8. Остановись. Следующий этап запускает человек.

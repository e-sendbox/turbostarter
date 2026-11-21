---
description: Этап 02. Тестирование Storybook
agent: qa
---

# Цель

Проверить витрину Storybook и зафиксировать дефекты. Работай только в `apps/storybook/tests`, тестовых конфигах и `prj_docs`.

# Шаги

1. Запусти `npm run stage:check 02`. Если проверка не прошла — остановись и покажи вывод.
2. Прочитай `prj_design/story-plan.md`, `prj_docs/01b-storybook.md` и `prj_docs/quality-passport.md`.
3. Составь матрицу «компонент → сценарий → ожидание» в `prj_docs/02-test-matrix.md`.
4. Покажи матрицу человеку. Дождись ответа.
5. Запусти `npm run storybook:test`. Если браузера нет — попроси человека выполнить `npm run browsers:install` и остановись.
6. Зафиксируй дефекты в `prj_docs/02-defects.md`: шаги, ожидание, факт, severity.
7. Заполни `prj_docs/02-qa-storybook.md`: что проверено, что упало, что осталось.
8. Остановись. Следующий этап запускает человек.

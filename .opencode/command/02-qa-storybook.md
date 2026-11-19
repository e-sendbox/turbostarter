---
description: Этап 02. Тестирование Storybook
agent: qa
---

# Цель

Проверить витрину Storybook и зафиксировать дефекты. Работай только в `apps/storybook/tests`, тестовых конфигах и `stages`.

# Шаги

1. Запусти `pnpm stage:guard 02`. Если страж не пропустил — остановись и покажи вывод.
2. Прочитай `design/story-plan.md`, `stages/01b-storybook.md` и `stages/quality-passport.md`.
3. Составь матрицу «компонент → сценарий → ожидание» в `stages/02-test-matrix.md`.
4. Покажи матрицу человеку. Дождись ответа.
5. Запусти `pnpm storybook:test`. Если браузера нет — попроси человека выполнить `pnpm browsers:install` и остановись.
6. Зафиксируй дефекты в `stages/02-defects.md`: шаги, ожидание, факт, severity.
7. Заполни `stages/02-qa-storybook.md`: что проверено, что упало, что осталось.
8. Остановись. Подтверждение этапа и запуск следующего этапа — за человеком.

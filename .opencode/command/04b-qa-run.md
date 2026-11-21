---
description: Этап 04b. Прогон тестов приложения
agent: qa
---

# Цель

Прогнать тесты приложения и зафиксировать результат. Работай только в тестовых файлах, тестовых конфигах и `agent_report`.

# Шаги

1. Запусти `npm run stage:check 04b`. Если проверка не прошла — остановись и покажи вывод.
2. Прочитай `agent_report/04a-test-design.md` и `agent_report/03-app.md`.
3. Запусти `npm run test:unit`.
4. Запусти `npm run test:e2e`. Если браузера нет — попроси человека выполнить `npm run browsers:install` и остановись.
5. Зафиксируй дефекты в `agent_report/04-defects.md`: шаги, ожидание, факт, severity.
6. Заполни `agent_report/04b-qa-run.md`: что прогнано, результаты, coverage, что осталось.
7. Остановись.

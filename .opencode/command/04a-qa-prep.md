---
description: Этап 04a. Тест-дизайн приложения
agent: qa
---

# Цель

Подготовить чек-листы и тесты приложения. Работай только в `apps/web/src` с файлами тестов, `apps/web/tests`, тестовых конфигах и `agent_report`.

# Шаги

1. Запусти `npm run stage:check 04a`. Если проверка не прошла — остановись и покажи вывод.
2. Прочитай `agent_report/03-app.md`, `agent_report/00-project-contract.md` и `agent_report/quality-passport.md`.
3. Составь unit- и E2E-чек-листы в `agent_report/04a-test-design.md`.
4. Подготовь тесты: unit — `apps/web/src/**/*.test.tsx`, E2E — `apps/web/tests/e2e/**`.
5. Покажи чек-листы человеку. Дождись ответа.
6. Запусти `npm run typecheck`.
7. Дополни `agent_report/04a-test-design.md` итогом: что покрыто, что нет, почему.
8. Остановись. Следующий этап запускает человек.

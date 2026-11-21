---
description: Этап 04a. Тест-дизайн приложения
agent: qa
---

# Цель

Подготовить чек-листы и тесты приложения. Работай только в `apps/web/src` с файлами тестов, `apps/web/tests`, тестовых конфигах и `prj_docs`.

# Шаги

1. Запусти `npm run stage:check 04a`. Если проверка не прошла — остановись и покажи вывод.
2. Прочитай `prj_docs/03-app.md`, `prj_docs/00-project-contract.md` и `prj_docs/quality-passport.md`.
3. Составь unit- и E2E-чек-листы в `prj_docs/04a-test-design.md`.
4. Подготовь тесты: unit — `apps/web/src/**/*.test.tsx`, E2E — `apps/web/tests/e2e/**`.
5. Покажи чек-листы человеку. Дождись ответа.
6. Запусти `npm run build:test:unit`.
7. Запусти `npm run build:test:e2e`.
8. Дополни `prj_docs/04a-test-design.md` итогом: что покрыто, что нет, почему.
9. Остановись. Следующий этап запускает человек.

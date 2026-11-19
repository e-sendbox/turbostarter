---
description: Этап 04a. Тест-дизайн приложения
agent: qa
---

# Цель

Подготовить чек-листы и тесты приложения. Работай только в `apps/web/src` с файлами тестов, `apps/web/tests`, тестовых конфигах и `stages`.

# Шаги

1. Запусти `pnpm stage:guard 04a`. Если страж не пропустил — остановись и покажи вывод.
2. Прочитай `stages/03-app.md`, `stages/00-project-contract.md` и `stages/quality-passport.md`.
3. Составь unit- и E2E-чек-листы в `stages/04a-test-design.md`.
4. Подготовь тесты: unit — `apps/web/src/**/*.test.tsx`, E2E — `apps/web/tests/e2e/**`.
5. Покажи чек-листы человеку. Дождись ответа.
6. Запусти `pnpm typecheck`.
7. Дополни `stages/04a-test-design.md` итогом: что покрыто, что нет, почему.
8. Остановись. Подтверждение этапа и запуск следующего этапа — за человеком.

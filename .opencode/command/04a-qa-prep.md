---
description: Этап 04a. Тест-дизайн приложения
agent: qa
---

# Цель

Подготовить чек-листы и тесты приложения. Работай только в `apps/web/src` с файлами тестов, `apps/web/tests`, тестовых конфигах и `prj_docs`.

# Шаги

1. Проверь файл предыдущего этапа: `prj_docs/03-app.md`. Если его нет — остановись и покажи, чего не хватает.
2. Прочитай `prj_docs/03-app.md`, `prj_docs/00-project-contract.md` и `prj_docs/quality-passport.md`.
3. Составь unit- и E2E-чек-листы в `prj_docs/04a-test-design.md`.
4. Подготовь тесты: unit — `apps/web/src/**/*.test.tsx`, E2E — `apps/web/tests/e2e/**`.
5. Покажи чек-листы человеку. Дождись ответа.
6. Запусти `npx turbo run @repo/web#build:test:unit @repo/web#build:test:e2e`.
7. Дополни `prj_docs/04a-test-design.md` итогом: что покрыто, что нет, почему.
8. Остановись. Следующий этап запускает человек.

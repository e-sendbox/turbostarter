---
description: Этап 04a. Тест-дизайн приложения
agent: qa
---

# Цель

Подготовить чек-листы и тесты приложения. Работай только в `apps/web/src` с файлами тестов, `apps/web/tests`, тестовых конфигах и `prj_docs`.

# Шаги

1. Проверь `prj_docs/prj_passport.md`. `prj_docs/qa_passport.md` создай или обнови. Если обязательного файла нет — остановись и покажи, чего не хватает.
2. Прочитай `prj_docs/prj_passport.md`; `prj_docs/qa_passport.md` используй при наличии.
3. Составь unit- и E2E-чек-листы в `prj_docs/qa_passport.md`.
4. Подготовь тесты: unit — `apps/web/src/**/*.test.tsx`, E2E — `apps/web/tests/e2e/**`.
5. Покажи чек-листы человеку. Дождись ответа.
6. Запусти `npx turbo run @repo/web#build:test:unit @repo/web#build:test:e2e`.
7. Обнови `prj_docs/qa_passport.md`: что покрыто, что нет, почему, статусы гейтов `build:test:unit` и `build:test:e2e`.
8. Если есть дефекты, зафиксируй их в `prj_docs/04a-qa-prep_bugs.md`.
9. Остановись. Следующий этап запускает человек.

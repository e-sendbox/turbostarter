---
description: Этап 04b. Прогон тестов приложения
agent: qa
---

# Цель

Прогнать тесты приложения и зафиксировать результат. Работай только в тестовых файлах, тестовых конфигах и `prj_docs`.

# Шаги

1. Проверь `prj_docs/prj_passport.md` и `prj_docs/qa_passport.md`. Если чего-то нет — остановись и покажи, чего не хватает.
2. Прочитай `prj_docs/prj_passport.md` и `prj_docs/qa_passport.md`.
3. Запусти `npx turbo run @repo/web#test:unit:app @repo/web#test:e2e:app`.
4. Зафиксируй дефекты в `prj_docs/04b-qa-run_bugs.md`: шаги, ожидание, факт, severity, статус.
5. Обнови `prj_docs/qa_passport.md`: что прогнано, результаты, coverage, что осталось, статусы гейтов `test:unit:app` и `test:e2e:app`.
6. Остановись.

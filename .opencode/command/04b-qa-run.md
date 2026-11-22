---
description: Этап 04b. Прогон тестов приложения
agent: qa
---

# Цель

Прогнать тесты приложения и зафиксировать результат. Работай только в тестовых файлах, тестовых конфигах и `prj_docs`.

# Шаги

1. Проверь файлы предыдущего этапа: `prj_docs/04a-test-design.md` и `prj_docs/03-app.md`. Если чего-то нет — остановись и покажи, чего не хватает.
2. Прочитай `prj_docs/04a-test-design.md` и `prj_docs/03-app.md`.
3. Запусти `npx turbo run @repo/web#test:unit:app @repo/web#test:e2e:app`.
4. Зафиксируй дефекты в `prj_docs/04-defects.md`: шаги, ожидание, факт, severity.
5. Заполни `prj_docs/04b-qa-run.md`: что прогнано, результаты, coverage, что осталось.
6. Остановись.

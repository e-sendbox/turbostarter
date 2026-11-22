---
description: Этап 01b. Storybook-витрина и TS-токены
agent: dev
---

# Goal

Собрать Storybook-витрину и типизированные TS-токены. Пиши в `packages/tokens/src/index.ts`, `apps/web/src`, `apps/storybook` и `prj_docs`; читай `prj_design`.

# Params

| в шагах              | заменять на                                    |
| -------------------- | ---------------------------------------------- |
| `{{passport}}`       | `prj_docs/prj_passport.md`                     |
| `{{inventory}}`      | `prj_design/inventory.json`                    |
| `{{token_plan}}`     | `prj_design/token-plan.md`                     |
| `{{component_plan}}` | `prj_design/component-plan.md`                 |
| `{{story_plan}}`     | `prj_design/story-plan.md`                     |
| `{{tokens_css}}`     | `packages/tokens/src/tokens.css`               |
| `{{tokens_index}}`   | `packages/tokens/src/index.ts`                 |
| `{{check}}`          | `npx turbo run @repo/storybook#storybook:build` |
| `{{qa_bugs}}`        | `prj_docs/02-qa-storybook_bugs.md`             |
| `{{bugs}}`           | `prj_docs/01b-storybook_bugs.md`               |

# Step

1. Проверь `{{passport}}`, `{{inventory}}`, `{{token_plan}}`, `{{component_plan}}`, `{{story_plan}}` и `{{tokens_css}}`. Если чего-то нет — остановись и покажи, чего не хватает.
2. Прочитай `{{passport}}`, `{{inventory}}`, `{{token_plan}}`, `{{component_plan}}`, `{{story_plan}}` и `{{tokens_css}}`.
3. Создай или обнови `{{tokens_index}}`: типизированное зеркало CSS-токенов и динамические константы (motion/state/theme) из `{{token_plan}}`. Не выдумывай отсутствующие значения: помечай `unknown` и спрашивай. Если динамике нужны новые CSS-переменные — допиши `{{tokens_css}}` и `{{token_plan}}`.
4. Добавь stories: page-stories в `apps/web/src/*.stories.tsx`; состояния, интеракции через `play`, viewports, loading/error/empty. Компоненты бери из `@repo/ui`, токены — из `@repo/tokens`.
5. Покажи человеку список stories и динамики. Дождись ответа.
6. Запусти `{{check}}`.
7. Обнови `{{passport}}`: экраны, stories, TS-токены, динамика и статус гейта `storybook:build` (`pass`/`fail`).
8. Обнови `{{qa_bugs}}`, если он есть: отметь исправленные и оставшиеся дефекты.
9. Свои дефекты зафиксируй в `{{bugs}}`.
10. Остановись. Следующий этап запускает человек.

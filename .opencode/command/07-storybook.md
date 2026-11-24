---
description: Этап 07. Storybook-витрина (опционально)
agent: dev
---

# Goal

Собрать Storybook-витрину. Пиши в `apps/storybook` и `prj_docs`; читай `prj_design`. Поведение бери из `component-plan` и `inventory`.

# Артефакт и границы

Витрина UI:
- stories компонентов и экранов;
- состояния, viewports, play-сценарии;
- mock-данные;
- проверки a11y.

Источник компонентов: `@repo/ui`.
Источник данных: mock.
Гейт: `storybook:build`; тесты витрины после подключения.

# Params

| в шагах              | заменять на                                    |
| -------------------- | ---------------------------------------------- |
| `{{passport}}`       | `prj_docs/prj_passport.md`                     |
| `{{inventory}}`      | `prj_design/inventory.json`                    |
| `{{token_plan}}`     | `prj_design/token-plan.md`                     |
| `{{component_plan}}` | `prj_design/component-plan.md`                 |
| `{{tokens_css}}`     | `packages/tokens/src/tokens.css`               |
| `{{tokens_index}}`   | `packages/tokens/src/index.ts`                 |
| `{{check}}`          | `npx turbo run @repo/storybook#storybook:build` |
| `{{qa_bugs}}`        | `prj_docs/08-qa-storybook_bugs.md`             |
| `{{bugs}}`           | `prj_docs/07-storybook_bugs.md`                |

# Step

1. Проверь `{{passport}}`, `{{inventory}}`, `{{token_plan}}`, `{{component_plan}}`, `{{tokens_css}}` и `{{tokens_index}}`. Если чего-то нет — остановись и покажи, чего не хватает.
2. Прочитай `{{passport}}`, `{{inventory}}`, `{{token_plan}}`, `{{component_plan}}`, `{{tokens_css}}` и `{{tokens_index}}`.
3. Используй TS-токены из `{{tokens_index}}`. Константы поведения, нужные только витрине, держи в `apps/storybook`.
4. Собери stories в `apps/storybook/stories`: компоненты и page-stories, состояния, интеракции через `play`, viewports, loading/error/empty. Компоненты бери из `@repo/ui`, данные — mock.
5. Покажи человеку список stories и поведения. Дождись ответа.
6. Запусти `{{check}}`.
7. Обнови `{{passport}}`: экраны, stories, поведение и статус гейта `storybook:build` (`pass`/`fail`).
8. Обнови `{{qa_bugs}}`, если он есть: отметь исправленные и оставшиеся дефекты.
9. Свои дефекты зафиксируй в `{{bugs}}`.
10. Остановись. Следующий этап запускает человек.

---
description: Этап 01a. UI-кит из Figma
agent: dev
---

# Goal

Собрать CSS-токены и UI-кит из Figma. Результат: CSS-токены в `packages/tokens`, компоненты и stories в `packages/ui`, планы в `prj_design`, отчёт в `prj_docs`. TS-токены — этап 01b.

# Skills
`figma-rest-ui-kit`.

# Params

| в шагах              | заменять на                       |
| -------------------- | --------------------------------- |
| `{{passport}}`       | `prj_docs/prj_passport.md`        |
| `{{check}}`          | `npx turbo run @repo/ui#ui:build` |
| `{{figma_raw}}`      | `prj_design/raw/figma.json`       |
| `{{assets_raw}}`     | `prj_design/raw/assets/`          |
| `{{ui_inventory}}`   | `prj_design/inventory.json`       |
| `{{token_plan}}`     | `prj_design/token-plan.md`        |
| `{{asset_plan}}`     | `prj_design/asset-plan.md`        |
| `{{component_plan}}` | `prj_design/component-plan.md`    |
| `{{story_plan}}`     | `prj_design/story-plan.md`        |
| `{{tokens_css}}`     | `packages/tokens/src/tokens.css`  |

# Step

1. Если `{{passport}}` нет — создай его с разделами: проект, источник дизайна, границы, статусы гейтов. Прочитай паспорт.
2. Проверь `FIGMA_TOKEN` и `FIGMA_FILE_KEY`. При отсутствии попроси человека экспортировать токен и передать в чат ссылку на Figma.
3. Через Figma REST API сохрани полный ответ с `interactions`/`transition*` в `{{figma_raw}}`, ассеты — в `{{assets_raw}}`. Работай из сохранённого ответа (Starter plan).
4. Заполни `{{ui_inventory}}` и создай `{{token_plan}}`, `{{asset_plan}}`, `{{component_plan}}`, `{{story_plan}}` по схеме `prj_design/README.md`.
5. Покажи человеку компоненты, состояния, интеракции и истории. Отсутствующие данные помечай `unknown` и уточняй у человека. Дождись ответа.
6. Собери CSS-токены в `{{tokens_css}}`.
7. Собери компоненты и stories в `packages/ui/src`.
8. Выполни `{{check}}` до 3 фиксов: exit 0 → 9; exit ≠0 → исправь `packages/tokens`/`packages/ui` и повтори; после 3-го фикса — вопрос «повтор/стоп»; повтор → 8 (ещё 3), стоп → 9 `fail`.
9. Обнови `{{passport}}`: CSS-токены, компоненты, stories, динамика, статус `ui:build` (`pass`/`fail`).
10. Остановись. Следующий этап запускает человек.

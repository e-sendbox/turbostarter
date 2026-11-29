---
description: Этап 01a. UI-кит из Figma
agent: dev
---

# Goal

Собрать UI-кит из Figma.

# Артефакт и границы
UI-кит — библиотека:
- CSS/TS-токены;
- компоненты и состояния;
- стили и ассеты;
- публичные типы и экспорты.

Зона: `packages/tokens` и `packages/ui`.
Зависимости: React, `@repo/tokens`.
Состав ограничен перечисленным.
Гейт: `ui:check`.

# Skills
Загрузи первым: `access`.
Методика этапа: `figma-rest-ui-kit`.


# Params

| в шагах              | заменять на                       |
| -------------------- | --------------------------------- |
| `{{passport}}`       | `prj_docs/prj_passport.md`        |
| `{{check}}`          | `npx turbo run @repo/ui#ui:check` |
| `{{figma_pull}}`     | `npx turbo run //#figma:pull`     |
| `{{figma_raw}}`      | `prj_design/raw/figma.json`       |
| `{{assets_raw}}`     | `prj_design/raw/assets/`          |
| `{{ui_inventory}}`   | `prj_design/inventory.json`       |
| `{{token_plan}}`     | `prj_design/token-plan.md`        |
| `{{asset_plan}}`     | `prj_design/asset-plan.md`        |
| `{{component_plan}}` | `prj_design/component-plan.md`    |
| `{{tokens_css}}`     | `packages/tokens/src/tokens.css`  |
| `{{tokens_index}}`   | `packages/tokens/src/index.ts`    |

# StepMap

```text
[FIGMA URL + FIGMA_TOKEN]
            │
            ▼
     ┌─────────────┐
     │    FETCH    │  raw/figma.json
     │             │  raw/styles-nodes.json
     │             │  raw/image-fills.json
     │             │  raw/assets/
     │             │  raw/fetch-summary.json
     └──────┬──────┘
            │ raw/*
            ▼
     ┌─────────────┐
     │    INDEX    │  raw/node-index.json
     │    (jq)     │
     └──────┬──────┘
            │ node-index.json
            ▼
     ┌─────────────┐
     │  INVENTORY  │  inventory.json
     │   (agent)   │
     └──────┬──────┘
            │ inventory.json
            ▼
     ┌─────────────┐
     │     PLAN    │  kit-plan.json
     │   (agent)   │
     └──────┬──────┘
            │ kit-plan.json
            ▼
     ┌─────────────┐
     │    HUMAN    │  ответы / правки
     └──┬───────┬──┘
        │       │
        ▼       ▼
  ┌─────────┐ ┌──────────────┐
  │ ASSETS  │ │  COMPONENTS  │
  │  copy   │ │  TSX + index │
  └────┬────┘ └──────┬───────┘
       │ assets +    │ code
       │ manifest    │
       └──────┬──────┘
              ▼
        ┌──────────┐
        │  CHECKS  │  pass/fail
        └────┬─────┘
             ▼
        ┌──────────┐
        │  REPORT  │  prj_passport.md
        └──────────┘
```

| Переход | Комментарий |
| --- | --- |
| Figma → FETCH | Вход: URL и токен. Выход: raw-файлы. API-клиент с официальной спекой/высоким рейтингом; 429 — останов, без retry. Inventory здесь не строится. |
| FETCH → INDEX | Вход: raw. Выход: плоский `node-index.json`. `jq` вытаскивает id, type, name, componentId, variant properties, interactions, exportSettings, boundVariables. Решений дизайна нет. |
| INDEX → INVENTORY | Вход: `node-index.json`. Выход: `inventory.json`. Агент нормализует варианты и состояния (`focused` → `focus` и т.п.), помечает `unknown`. Проверка Ajv. |
| INVENTORY → PLAN | Вход: `inventory.json`. Выход: `kit-plan.json`. Агент принимает решения: shadcn-база, варианты, states, props/events, a11y, ассеты, открытые вопросы. Отдельного token-этапа нет. Проверка Ajv. |
| PLAN → HUMAN | Вход: `kit-plan.json`. Выход: подтверждение или правки. Показ summary в чат; файлы не меняются до ответа. |
| HUMAN → INVENTORY | Обратная связь при неясностях: ответы человека уточняют `unknown` и возвращаются в inventory/plan. |
| HUMAN → ASSETS | Вход: выбранные ассеты. Выход: `packages/ui/src/assets/` и `asset-manifest.json`. Копирование/бэкап через MCP; Figma не вызывается. |
| HUMAN → COMPONENTS | Вход: утверждённый план. Выход: TSX и `index.ts`. CSS-переменные/стили используются по месту; отдельного design-token артефакта нет. |
| ASSETS + COMPONENTS → CHECKS | Вход: код и ассеты. Выход: pass/fail. Специализированные проверки; при fail — цикл исправлений. |
| CHECKS → REPORT | Вход: результаты проверок. Выход: `prj_docs/prj_passport.md`. Единственный MD-артефакт: статусы, решения, открытые вопросы. |

# Step

1. Прочитай `prj_docs/prj_passport.md` через `read`. Если файла нет — создай его с разделами: проект, источник дизайна, границы, статусы гейтов.
2. Выполни `npx turbo run //#check:figma-token`. Exit ≠ 0 — используй skill `access`. `FIGMA_FILE_KEY` возьми из чата; при отсутствии запроси.
3. Выполни `FIGMA_FILE_KEY=<key> {{figma_pull}}`. Задача сохранит `{{figma_raw}}` и `{{assets_raw}}`. Дальше работай из сохранённого ответа.
4. Заполни `{{ui_inventory}}` и создай `{{token_plan}}`, `{{asset_plan}}`, `{{component_plan}}` по схеме `prj_design/README.md`.
5. Выбери используемые изображения из `{{ui_inventory}}` и `{{asset_plan}}`. Скопируй каждое `filesystem_copy_file` в `packages/ui/src/assets`; существующий target сначала перенеси `filesystem_move_file` в `prj_design/backups/`. Запиши `prj_design/asset-manifest.json`.
6. Покажи человеку компоненты, состояния и интеракции. Отсутствующие данные помечай `unknown` и уточняй. Остановись и дождись ответа.
7. Собери CSS-токены в `{{tokens_css}}` и TS-зеркало в `{{tokens_index}}`.
8. Собери компоненты в `packages/ui/src`.
9. Сверь планы с реализацией в `packages/tokens` и `packages/ui`; расхождения исправь.
10. Выполни `{{check}}` до 3 фиксов: exit 0 → 11; exit ≠0 → исправь `packages/tokens`/`packages/ui` и повтори; после 3-го фикса — вопрос «повтор/стоп»; повтор → 10 (ещё 3), стоп → 11 `fail`.
11. Обнови `{{passport}}`: статус `ui:check` (`pass`/`fail`) и открытые вопросы.
12. Остановись. Следующий этап запускает человек.

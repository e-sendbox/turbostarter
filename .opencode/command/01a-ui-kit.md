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

# Ключевые артефакты
     - inventory.json — факты: что есть в Figma, нормализованные состояния, interactions, assets, unknown.                - kit-plan.json — решения: что и как строим, какие ассеты берём, какие токены маппим.                                - asset-manifest.json — результат: что реально скопировано, source/target/localName.                                 - prj_passport.md — отчёт: статусы, краткие решения, открытые вопросы, без полного плана.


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
ЛЕГЕНДА
  [T]  turbo-task
  [A]  dev-агент
  [M]  MCP filesystem
  [H]  человек

                    FIGMA URL/key + FIGMA_TOKEN
                                 |
                                 v
              +--------------------------------------+
              | //#check:figma-token           [T]   |
              | проверка FIGMA_TOKEN                 |
              +------------------+-------------------+
                                 |
                                 v
              +--------------------------------------+
              | //#figma:pull                  [T]   |
              | FETCH + INDEX (без jq)               |
              |                                      |
              | ИСТОЧНИК / ИНДЕКС                    |
              | -> raw/figma.json                    |
              | -> raw/node-index.json               |
              |                                      |
              | ПРОИЗВОДНЫЕ / СТИЛИ                  |
              | -> raw/styles.json                   |
              | -> raw/styles-nodes.json             |
              | -> raw/image-fills.json              |
              |                                      |
              | ОПЦИОНАЛЬНО                          |
              | -> raw/variables.json                |
              |                                      |
              | БИНАРНИКИ                            |
              | -> raw/assets/                       |
              |                                      |
              | ЛОГИ                                 |
              | -> raw/fetch-summary.json            |
              +------------------+-------------------+
                                 |
                                 v
              +--------------------------------------+
              | INVENTORY                       [A]  |
              | читает raw + node-index              |
              | -> prj_design/inventory.json         |
              | нормализует states, помечает unknown |
              +------------------+-------------------+
                                 |
                                 v
              +--------------------------------------+
              | PLAN                            [A]  |
              | -> prj_design/kit-plan.json          |
              |                                      |
              | tokens: primitives/semantic/mapping  |
              | assets: nodeId/source/localName      |
              | components: shadcn base, variants,   |
              |   states, props/events, slots, a11y  |
              | openQuestions / unknown              |
              +------------------+-------------------+
                                 |
                                 v
              +--------------------------------------+
              | //#prj:check:inventory2kit-plan  [T] |
              | Ajv: inventory.json + kit-plan.json  |
              +------------------+-------------------+
                                 |
                                 v
              +--------------------------------------+
              | HUMAN                           [H]  |
              | компонент → props                    |
              | + open questions агента, ждет ок     |
              +------------------+-------------------+
                                 |
                    правки ------+------> INVENTORY / PLAN
                    (JSON)               -> //#prj:check:inventory2kit-plan -> HUMAN
                                 |
                                 v  подтверждено
              +--------------------------------------+
              | ASSETS                          [A]  |
              |                                 [M]  |
              | source: prj_design/raw/assets/       |
              |                                      |
              | filesystem_copy_file                 |
              | filesystem_move_file  (backup)       |
              | filesystem_create_directory          |
              | filesystem_get_file_info             |
              |                                      |
              | -> packages/ui/src/assets/           |
              | -> prj_design/asset-manifest.json    |
              +------------------+-------------------+
                                 |
                                 v
              +--------------------------------------+
              | TOKENS                          [A]  |
              | -> packages/tokens/src/tokens.css    |
              | -> packages/tokens/src/index.ts      |
              +------------------+-------------------+
                                 |
                                 v
              +--------------------------------------+
              | COMPONENTS                      [A]  |
              | -> packages/ui/src/components/       |
              | -> packages/ui/src/index.ts          |
              +------------------+-------------------+
                                 |
                                 v
              +--------------------------------------+
              | CHECKS                          [T]  |
              |                                      |
              | //#prj:check:kit-plan2assets         |
              |   Ajv manifest + наличие target      |
              |                                      |
              | @repo/ui#ui:check                    |
              |   lint / typecheck / stylelint       |
              |   publint / knip / tailwind          |
              |   tokens build                       |
              +------------------+-------------------+
                                 |
                                 v
              +--------------------------------------+
              | REPORT                          [A]  |
              | -> prj_docs/prj_passport.md          |
              | единственный stage-MD                |
              +--------------------------------------+
```

Коротко по схеме:
- `//#figma:pull` делает и FETCH, и INDEX; отдельной `jq`-задачи нет.
- MCP используется только на `ASSETS`; для него нужны абсолютные пути.
- `ui:check` запускается только на `CHECKS`, не при токенах/компонентах.
- `//#prj:check:inventory2kit-plan` — до человека; `//#prj:check:kit-plan2assets` — после копирования ассетов.
- `setup.sh` в этом флоу не участвует.
- ASSETS и TOKENS независимы; можно распараллелить, но COMPONENTS — после обоих.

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

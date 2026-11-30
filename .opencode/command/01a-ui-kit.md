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


# Roles
- `[T]` turbo-task — детерминированные задачи и гейты.
- `[A]` dev-агент — inventory, kit-plan, токены, компоненты, отчёт.
- `[M]` MCP filesystem — только бинарные ассеты.
- `[H]` человек — URL/key и подтверждение props/open questions.

# Input

1. Выполни `npx turbo run //#check:figma-token`. Exit ≠ 0 — используй skill `access`.
2. Запроси у человека Figma URL или `FIGMA_FILE_KEY`. Без него не продолжай.
3. Передай URL/key в `FIGMA_FILE_KEY` для `//#figma:pull`.

# Steps

```text
                    FIGMA URL/key + FIGMA_TOKEN
                                 |
                                 v
              +[01]----------------------------------+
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
              +[02]----------------------------------+
              | INVENTORY                       [A]  |
              | читает raw + node-index              |
              | -> prj_design/inventory.json         |
              | нормализует states, помечает unknown |
              +------------------+-------------------+
                                 |
                                 v
              +[03]----------------------------------+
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
              +[04]----------------------------------+
              | //#prj:check:inventory2kit-plan  [T] |
              | Ajv: inventory.json + kit-plan.json  |
              +------------------+-------------------+
                                 |
                                 v
              +[05]----------------------------------+
              | HUMAN                           [H]  |
              | компонент → props                    |
              | + open questions агента, ждет ок     |
              +------------------+-------------------+
                                 |
                    правки ------+------> INVENTORY / PLAN
                    (JSON)               -> //#prj:check:inventory2kit-plan -> HUMAN
                                 |
                                 v  подтверждено
              +[06]----------------------------------+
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
              +[07]----------------------------------+
              | TOKENS                          [A]  |
              | -> packages/tokens/src/tokens.css    |
              | -> packages/tokens/src/index.ts      |
              +------------------+-------------------+
                                 |
                                 v
              +[08]----------------------------------+
              | COMPONENTS                      [A]  |
              | -> packages/ui/src/components/       |
              | -> packages/ui/src/index.ts          |
              +------------------+-------------------+
                                 |
                                 v
              +[09]----------------------------------+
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
              +[10]----------------------------------+
              | REPORT                          [A]  |
              | -> prj_docs/prj_passport.md          |
              | единственный stage-MD                |
              +--------------------------------------+
```

## Аннотации

### 01 //#figma:pull

Выполни `FIGMA_FILE_KEY='<URL or key>' npx turbo run //#figma:pull`. Прочитай `prj_design/raw/fetch-summary.json`: 429/403 — останов без retry; критичные warnings — уточни у человека. Задача сохраняет `raw/*`, `raw/node-index.json` и `raw/assets/`. Inventory здесь не строится.

### 02 INVENTORY

Собери `prj_design/inventory.json` из `prj_design/raw/figma.json` и `prj_design/raw/node-index.json`: frames, styles, components, variants/states, interactions, motion, responsive, content, assets, unknown. Нормализуй состояния (`focused` → `focus` и т.п.). Решений дизайна не принимай.

### 03 PLAN

Собери `prj_design/kit-plan.json`: tokens (primitives/semantic/mapping/themes), assets (nodeId/source/localName/format/purpose), components (shadcn base, variants, states, props/events, slots, a11y, behavior, tokens, custom/compose), openQuestions. MD-планов нет.

### 04 //#prj:check:inventory2kit-plan

Выполни `npx turbo run //#prj:check:inventory2kit-plan`. Ошибки — исправь `inventory.json`/`kit-plan.json` и повтори. HUMAN не запускай, пока задача не вернёт exit 0.

### 05 HUMAN

Покажи человеку только список `компонент → props` и `openQuestions`. Inventory, токены и ассеты не показывай. `packages/**` не меняй. При правках обнови `kit-plan.json`, повтори шаг 04 и покажи снова. После подтверждения запиши approval в паспорт.

### 06 ASSETS

После подтверждения выбери ассеты из `kit-plan.json`. Через MCP filesystem с абсолютными путями: создай target-каталоги, существующий target перенеси в `prj_design/backups/` с уникальным именем, скопируй source из `prj_design/raw/assets/` в `packages/ui/src/assets/`, проверь файл и запиши `prj_design/asset-manifest.json`. Выполни `npx turbo run //#prj:check:kit-plan2assets`. MCP недоступен — стоп и `access`. Figma не вызывай.

### 07 TOKENS

Собери `packages/tokens/src/tokens.css` и TS-зеркало `packages/tokens/src/index.ts` из `kit-plan.json`. Token-plan MD не создавай.

### 08 COMPONENTS

Собери компоненты и `packages/ui/src/index.ts` из `kit-plan.json` и `inventory.json`. Component-plan MD не создавай.

### 09 CHECKS

Выполни `npx turbo run //#prj:check:kit-plan2assets` и `npx turbo run @repo/ui#ui:check`. До 3 циклов: data-ошибки → JSON/assets; ошибки кода → `packages/tokens`/`packages/ui`; падение из-за `package.json`/`turbo.json`/конфигов/зависимостей/тестов → стоп и `access`. После 3-го цикла — вопрос «повтор/стоп». `setup.sh` не запускай.

### 10 REPORT

Обнови `prj_docs/prj_passport.md`: статусы pull/index/inventory/plan/Ajv/human/assets/ui:check, решения, открытые вопросы. Это единственный stage-MD. Остановись; следующий этап запускает человек.

## Остановки

- нет `FIGMA_TOKEN` или exit ≠ 0 на `//#check:figma-token` → `access`;
- нет URL/`FIGMA_FILE_KEY` → запроси у человека;
- 429/403 Figma → стоп, без retry;
- критичные warnings/пустые ключевые данные → вопрос человеку;
- ошибки Ajv/data не исправляются → стоп;
- MCP filesystem недоступен → стоп и `access`;
- human не подтвердил props/open questions → пакеты не менять;
- `ui:check` падает из-за config/package.json/turbo.json/зависимостей/тестов → стоп и `access`.

# Steps (deprecated)

Не использовать: старый список оставлен для ориентира и будет удалён. Он ссылается на старые MD-планы и `{{...}}`-переменные.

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

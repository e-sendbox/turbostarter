# Project design

Входные данные и решения дизайна проекта. Заполняется на этапе UI-кита (01a). Источник — Figma REST API; 01a создаёт JSON-артефакты, MD-планов нет.

## Файлы

| Файл                | Что внутри                                                   |
| ------------------- | ------------------------------------------------------------ |
| `inventory.json`    | факты из Figma: фреймы, тексты, стили, переменные, компоненты, варианты/состояния, interactions, motion, responsive, content, assets, unknown |
| `kit-plan.json`     | решения: tokens (primitives/semantic/mapping/themes), assets (nodeId/source/localName/format/purpose/status), components (componentId, shadcn base, variants, states, props/events, slots, a11y, behavior, tokens, custom/compose), openQuestions, unknown |
| `asset-manifest.json` | результат копирования: nodeId/source/target/localName/format |
| `raw/figma.json`    | сырой ответ Figma REST API                                   |
| `raw/node-index.json` | плоский индекс узлов: id, type, name, page, componentId, variantProperties, componentPropertyDefinitions, interactions, transition, exportSettings, boundVariables |
| `raw/styles.json`   | метаданные стилей Figma                                      |
| `raw/styles-nodes.json` | значения стилей по `node_id`                             |
| `raw/image-fills.json` | карта imageRef → URL                                     |
| `raw/exports.json`  | узлы с `exportSettings`                                      |
| `raw/fetch-summary.json` | итог загрузки и warnings                                |
| `raw/variables.json` | переменные Figma, если `FIGMA_FETCH_VARIABLES=1`           |
| `raw/assets/`       | сырые ассеты и превью из Figma                               |

`raw/` не коммитится. `inventory.json`, `kit-plan.json` и `asset-manifest.json` коммитятся.

## Контракт и проверки

- Схемы: `turbo_scripts/schemas/inventory.schema.json`, `turbo_scripts/schemas/kit-plan.schema.json`, `turbo_scripts/schemas/asset-manifest.schema.json`.
- Переход `inventory.json → kit-plan.json`: `//#prj:check:inventory2kit-plan`.
- Переход `kit-plan.json → asset-manifest.json`: `//#prj:check:kit-plan2assets`.
- MD-планов нет: решения хранятся в `kit-plan.json`, факты — в `inventory.json`.

## shadcn/Tailwind

- `inventory.json` фиксирует факты без решений; `kit-plan.json` фиксирует решения.
- `kit-plan.json.tokens.mapping` задаёт маппинг: sourceId → token → shadcn-переменная → Tailwind theme.
- `kit-plan.json.components` задаёт маппинг: componentId → shadcn base → variant/size → состояния → токены → custom/compose.
- Состояния (`hover`, `focus-visible`, `active`, `disabled`, `loading`, `selected`) описываются как CSS/ARIA, а не как отдельные компоненты.
- Если дизайн не совпадает с анатомией shadcn — кастомизация исходника или custom-компонент на Base UI.
- Визуальные значения в компонентах — только через токены; сырые цвета и px запрещены.
- Темы: `:root` и `.dark`, как в `packages/ui/src/styles.css`.

## Источник

- Figma REST API (01a).
- `FIGMA_TOKEN` — переменная окружения.
- `FIGMA_FILE_KEY` — переменная окружения или аргумент чата.
- `FIGMA_FETCH_VARIABLES=1` — опционально включает `raw/variables.json`.
- `01a` проверяет `FIGMA_TOKEN` задачей `//#check:figma-token`, `FIGMA_FILE_KEY` — при запуске `//#figma:pull`.

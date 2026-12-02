# Project design

Входные данные и решения дизайна проекта. Заполняется на этапах 01a (Figma или сайт); 02a собирает UI-кит. JSON-артефакты, MD-планов нет.

## Файлы

| Файл | Что внутри |
| --- | --- |
| `inventory.json` | факты: фреймы/страницы, тексты, стили, переменные, компоненты, варианты/состояния, interactions, motion, responsive, content, assets, unknown |
| `kit-plan.json` | решения: tokens (primitives/semantic/mapping/themes), assets (nodeId/source/localName/format/purpose/status), components (componentId, shadcn base, variants, states, props/events, slots, a11y, behavior, tokens, refs, custom/compose), openQuestions, unknown |
| `asset-manifest.json` | результат 02a: nodeId/source/target/localName/format |
| `raw/figma.json` | сырой ответ Figma REST API |
| `raw/node-index.json` | плоский индекс узлов: id, type, name, page, componentId, variantProperties, componentPropertyDefinitions, interactions, transition, exportSettings, boundVariables |
| `raw/styles.json` | метаданные стилей Figma |
| `raw/styles-nodes.json` | значения стилей по `node_id` |
| `raw/image-fills.json` | карта imageRef → URL |
| `raw/exports.json` | узлы с `exportSettings` |
| `raw/fetch-summary.json` | итог загрузки Figma и warnings |
| `raw/variables.json` | переменные Figma, если `FIGMA_FETCH_VARIABLES=1` |
| `raw/site/site.json` | source, карта страниц, page audit, summary |
| `raw/site/assets.json` | output `//#site:assets`: id/url/type/pageIds/localPath/bytes/ok |
| `raw/refs/` | reference-скриншоты Figma или сайта |
| `raw/assets/` | бинарные ассеты из Figma или сайта |

`raw/` не коммитится. `inventory.json`, `kit-plan.json` и `asset-manifest.json` коммитятся.

`raw/site/mcp/` — временный output Playwright MCP, не контракт.

## Контракт и проверки

- Схемы: `turbo_scripts/schemas/inventory.schema.json`, `turbo_scripts/schemas/kit-plan.schema.json`, `turbo_scripts/schemas/asset-manifest.schema.json`.
- Переход `inventory.json → kit-plan.json`: `//#prj:check:inventory2kit-plan`.
- Переход `kit-plan.json → asset-manifest.json`: `//#prj:check:kit-plan2assets`.
- `kit-plan.assets[].source` указывает на файл в `raw/assets`; `kit-plan.components[].refs` — на screenshots в `raw/refs`.
- Сайт: `//#site:assets` читает `raw/site/site.json.assets`, скачивает в `raw/assets/` и пишет `raw/site/assets.json`.
- Source-specific evidence (`raw/figma.json`, `raw/site/`, `raw/fetch-summary.json`, `raw/site/assets.json`) в 02a не передаётся.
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

### Figma

- Figma REST API (01a).
- `FIGMA_TOKEN` — переменная окружения.
- `FIGMA_FILE_KEY` — переменная окружения или аргумент чата.
- `FIGMA_FETCH_VARIABLES=1` — опционально включает `raw/variables.json`.
- `01a` проверяет `FIGMA_TOKEN` задачей `//#check:figma-token`, `FIGMA_FILE_KEY` — при запуске `//#figma:pull`.

### Сайт

- `SITE_URL` — remote или local.
- Auth — роль + login/password или storage state; по умолчанию анонимно.
- `SITE_DEPTH` — предел обхода, по умолчанию 10.
- Capture выполняется через Playwright MCP; `//#site:assets` скачивает ассеты.

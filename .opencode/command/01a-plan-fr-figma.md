---
description: План UI-кита из Figma
agent: dev
---

# Goal

Собрать план UI-кита из Figma.

# Artifact and Boundaries
План UI-кита:
- inventory.json — факты;
- kit-plan.json — решения;
- raw/ — исходные данные Figma;
- raw/refs/ — reference-скриншоты;
- prj_docs/prj_passport.md — отчёт.

Зона: `prj_design`, `prj_docs`.

# Skills
Загрузи первым: `access`.

# Key Artifacts
     - inventory.json — факты: что есть в Figma, нормализованные состояния, interactions, assets, unknown.
     - kit-plan.json — решения: что и как строим, какие ассеты берём, какие токены маппим.

# Roles
- `[T]` turbo-task — детерминированные задачи и гейты.
- `[A]` dev-агент — inventory, kit-plan, отчёт.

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
              | -> raw/refs/                         |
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
              |   refs из raw/refs                   |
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
              | REPORT                          [A]  |
              | -> prj_docs/prj_passport.md          |
              | единственный stage-MD                |
              +--------------------------------------+
```

## Annotations

### 01 //#figma:pull

Выполни `FIGMA_FILE_KEY='<URL or key>' npx turbo run //#figma:pull`. Прочитай `prj_design/raw/fetch-summary.json`: 429/403 — останов без retry; критичные warnings — уточни у человека. Задача сохраняет `raw/*`, `raw/node-index.json`, `raw/refs/` и `raw/assets/`. Inventory здесь не строится.

### 02 INVENTORY

Собери `prj_design/inventory.json` из `prj_design/raw/figma.json` и `prj_design/raw/node-index.json`: frames, styles, components, variants/states, interactions, motion, responsive, content, assets, unknown. Нормализуй состояния (`focused` → `focus` и т.п.). Решений дизайна не принимай.

### 03 PLAN

Собери `prj_design/kit-plan.json`: tokens (primitives/semantic/mapping/themes), assets (nodeId/source/localName/format/purpose), components (shadcn base, variants, states, props/events, slots, a11y, behavior, tokens, refs, custom/compose), openQuestions. `assets[].source` указывает на файл в `raw/assets`, `components[].refs` — на screenshots в `raw/refs`. MD-планов нет.

### 04 //#prj:check:inventory2kit-plan

Выполни `npx turbo run //#prj:check:inventory2kit-plan`. Ошибки — исправь `inventory.json`/`kit-plan.json` и повтори. HUMAN не запускай, пока задача не вернёт exit 0.

### 05 REPORT

Обнови `prj_docs/prj_passport.md`: статусы pull/index/refs/inventory/plan/Ajv, решения, открытые вопросы. Это единственный stage-MD. Остановись; следующий этап запускает человек.

## Stop Conditions

- нет `FIGMA_TOKEN` или exit ≠ 0 на `//#check:figma-token` → `access`;
- нет URL/`FIGMA_FILE_KEY` → запроси у человека;
- 429/403 Figma → стоп, без retry;
- критичные warnings/пустые ключевые данные → вопрос человеку;
- selected asset не имеет `source` или `source` вне `raw/assets`;
- planned component не имеет refs — `openQuestion`;
- ошибки Ajv/data не исправляются → стоп;

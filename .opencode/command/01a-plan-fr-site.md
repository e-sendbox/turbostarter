---
description: План UI-кита из сайта
agent: dev
---

# Goal

Собрать план UI-кита по запущенному сайту.

# Artifact and Boundaries
План UI-кита:
    - inventory.json — факты;
    - kit-plan.json — решения;
    - raw/site/ — исходные данные сайта;
    - raw/refs/ — скриншоты страниц и состояний;
    - raw/assets/ — бинарные ассеты;
    - prj_docs/prj_passport.md — отчёт.

Контракт `raw/site/`:
- `source.json` — url, auth {mode, role}, depth, viewports, startedAt, finishedAt.
- `page-tree.json` — id, url, title, template, depth, parentId, status, desktop, mobile, dom, a11y.
- `states.json` — pageId, element, action, state, screenshot, ok.
- `computed-styles.json` — tokens (colors, type, space, radius, shadow, motion), components.
- `assets.json` — id, url, type, pageIds, localPath, bytes, ok.
- `summary.json` — counts, coverage, warnings, skipped.

Зона: `prj_design`, `prj_docs`.

# Skills
Загрузи первым: `access`.
Методика: `site-source`.

# Key Artifacts
     - inventory.json — факты сайта: страницы, UI-паттерны, состояния, токены, ассеты, unknown.
     - kit-plan.json — решения: компоненты, токены, ассеты.

# Roles
- `[T]` turbo-task — детерминированные задачи и гейты.
- `[A]` dev-агент — inventory, kit-plan, отчёт.
- `[M]` Playwright MCP — браузер, клики, DOM, скриншоты.

# Input
1. `SITE_URL` — remote или local. Обязательно.
2. Auth — роль + login/password или storage state; опционально, по умолчанию анонимно.
3. `SITE_DEPTH` — предел обхода, по умолчанию 10.
4. Источник — URL и браузер.

# Steps

```text
                      SITE_URL + auth
                                 |
                                 v
              +[01]----------------------------------+
              | SITE CAPTURE                   [M]   |
              | Playwright MCP                       |
              | -> raw/site/source.json              |
              | -> raw/site/page-tree.json           |
              | -> raw/site/dom/ + a11y/             |
              | -> raw/site/computed-styles.json     |
              | -> raw/site/states.json              |
              | -> raw/site/assets.json              |
              | -> raw/refs/pages/ + states/         |
              | -> raw/assets/                       |
              +------------------+-------------------+
                                 |
                                 v
              +[02]----------------------------------+
              | ASSETS                          [T]  |
              | //#site:assets                       |
              | raw/site/assets.json -> raw/assets/  |
              +------------------+-------------------+
                                 |
                                 v
              +[03]----------------------------------+
              | INVENTORY                       [A]  |
              | raw/site/ + raw/refs/                |
              | -> prj_design/inventory.json         |
              | нормализует states, помечает unknown |
              +------------------+-------------------+
                                 |
                                 v
              +[04]----------------------------------+
              | PLAN                            [A]  |
              | -> prj_design/kit-plan.json          |
              |                                      |
              | tokens: primitives/semantic/mapping  |
              | assets: source/localName/format      |
              | components: shadcn base, variants,   |
              |   states, props/events, slots, a11y  |
              | openQuestions / unknown              |
              +------------------+-------------------+
                                 |
                                 v
              +[05]----------------------------------+
              | //#prj:check:inventory2kit-plan  [T] |
              | Ajv: inventory.json + kit-plan.json  |
              +------------------+-------------------+
                                 |
                                 v
              +[06]----------------------------------+
              | REPORT                          [A]  |
              | -> prj_docs/prj_passport.md          |
              | единственный stage-MD                |
              +--------------------------------------+
```

## Annotations

### 01 SITE CAPTURE
Открой `SITE_URL` в Playwright MCP, авторизуйся или анонимно. Построй page-tree по same-origin до `SITE_DEPTH` page-templates. Сними 1440/390, DOM/a11y, styles, состояния и asset URLs в `raw/site/` и `raw/refs/`. Safe-клики: меню, табы, модалки; destructive — `unknown`. Запиши `summary.json`, ассеты — в `raw/assets/`.

### 02 //#site:assets

Выполни `npx turbo run //#site:assets`. Задача скачивает media/fonts/icons из `raw/site/assets.json` в `raw/assets/`, обновляет `assets.json` и `summary.json`. Ошибки — warning и `complete:false`; критичные — HUMAN.

### 03 INVENTORY
Собери `prj_design/inventory.json` из `raw/site/` и `raw/refs/`: pages, UI-паттерны, states, styles, assets, content, responsive, interactions, unknown. Нормализуй состояния. Inventory — только факты.

### 04 PLAN
Собери prj_design/kit-plan.json: tokens, assets, components (shadcn base, variants, states, props/events, slots, a11y), openQuestions. Сайт даёт факты, план задаёт архитектуру.

### 05 //#prj:check:inventory2kit-plan
Выполни `npx turbo run //#prj:check:inventory2kit-plan`. Ошибки — исправь `inventory.json`/`kit-plan.json` и повтори.

### 06 REPORT
Обнови prj_docs/prj_passport.md: URL, auth mode, pages/states, inventory/plan/Ajv, unknown, open questions. Остановись; 02a-ui-kit запускает человек.

## Stop Conditions
    - нет SITE_URL → запроси;
    - auth/CAPTCHA/2FA → HUMAN;
    - Playwright MCP недоступен → access;
    - достигнут `SITE_DEPTH` или неясный клик → HUMAN/unknown;
    - ошибки Ajv/data не исправляются → стоп.

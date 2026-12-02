---
description: План UI-кита из сайта
agent: dev
---

# Goal

Собрать план UI-кита по запущенному сайту.

# Artifact and Boundaries

План UI-кита:
- `inventory.json` — факты;
- `kit-plan.json` — решения;
- `raw/site/site.json` — source, карта страниц, аудит, summary;
- `raw/site/assets.json` — результат загрузки ассетов;
- `raw/refs/` — screenshots страниц и состояний;
- `raw/assets/` — бинарные ассеты;
- `prj_docs/prj_passport.md` — отчёт.

Контракт `site.json`:
- `source` — url, auth {mode, role}, depth, viewports, startedAt/finishedAt;
- `pages[]` — id, url, title, template, depth, parentId, status, refs, sections, components[] (с `refs`), states, styles, content, a11y, assetIds, unknown;
- `assets[]` — id, url, type, pageIds;
- `summary` — counts, coverage, warnings, skipped.

Контракт `assets.json`:
- `id`, `url`, `type`, `pageIds`, `localPath`, `bytes`, `ok`.

`assets.json` создаёт только `site:assets`; `site.json` остаётся источником URL.

В `kit-plan.json`: `assets[].source` указывает на файл в `raw/assets`, `components[].refs` — на screenshots в `raw/refs`.

`raw/site/mcp/` — временный output, не контракт.

Зона: `prj_design`, `prj_docs`.

# Skills
Загрузи первым: `access`.
Методика: `site-source`.

# Key Artifacts
- `raw/site/site.json` — source + page map + page audit + summary.
- `raw/site/assets.json` — output `site:assets`: localPath/bytes/ok.
- `prj_design/inventory.json` — факты.
- `prj_design/kit-plan.json` — решения; assets с `source`, components с `refs`.
- `prj_docs/prj_passport.md` — статусы и open questions.

# Roles
- `[T]` turbo-task — детерминированные задачи и гейты.
- `[A]` dev-агент — inventory, kit-plan, отчёт.
- `[M]` Playwright MCP — браузер, клики, DOM, скриншоты.
- `[H]` человек — auth/CAPTCHA/2FA, неясные клики, open questions.

# Input
1. `SITE_URL` — remote или local. Обязательно.
2. Auth — роль + login/password или storage state; по умолчанию анонимно.
3. `SITE_DEPTH` — предел обхода, по умолчанию 10.

# Steps

```text
                      SITE_URL + auth
                                 |
                                 v
              +[01]----------------------------------+
              | PAGE MAP                        [M]  |
              | Playwright MCP                       |
              | -> site.json: source                 |
              | -> site.json: pages[discovered]      |
              | -> site.json: summary                |
              +------------------+-------------------+
                                 |
                                 v
              +[02]----------------------------------+
              | PAGE AUDIT                      [M]  |
              | Playwright MCP, по одной странице    |
              | -> site.json: pages + assets[] URL   |
              | -> site.json: components[].refs      |
              | -> site.json: summary                |
              | -> raw/refs/pages/ + states/         |
              | -> raw/refs/components/              |
              +------------------+-------------------+
                                 |
                                 v
              +[03]----------------------------------+
              | ASSETS                          [T]  |
              | //#site:assets                       |
              | site.json.assets -> raw/assets/      |
              | site.json read-only                  |
              | -> raw/site/assets.json (output)     |
              +------------------+-------------------+
                                 |
                                 v
              +[04]----------------------------------+
              | INVENTORY                       [A]  |
              | site.json.pages + raw/refs/          |
              | + raw/site/assets.json               |
              | -> prj_design/inventory.json         |
              | нормализует states, помечает unknown |
              +------------------+-------------------+
                                 |
                                 v
              +[05]----------------------------------+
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
              +[06]----------------------------------+
              | //#prj:check:inventory2kit-plan  [T] |
              | Ajv: inventory.json + kit-plan.json  |
              +------------------+-------------------+
                                 |
                                 v
              +[07]----------------------------------+
              | REPORT                          [A]  |
              | -> prj_docs/prj_passport.md          |
              | единственный stage-MD                |
              +--------------------------------------+
```

## Annotations

### 01 PAGE MAP

Открой `SITE_URL` в Playwright MCP, авторизуйся или работай анонимно. Пройди same-origin ссылки до `SITE_DEPTH`, сгруппируй страницы по page-templates. Создай `raw/site/site.json` с `source`, `pages[]` (`status: discovered`) и `summary`. Зафиксируй URL, title, template, depth, parentId. Детали страниц собирай на шаге 02.

### 02 PAGE AUDIT

Иди по `pages[]` по одной странице. Сними desktop/mobile screenshots в `raw/refs/pages/`, собери sections, components, states, styles, content и a11y summary. Для каждого компонента сними element screenshot в `raw/refs/components/` и запиши путь в `site.json.pages[].components[].refs`; page refs оставь для страницы. Безопасно прокликай меню, табы и модалки; destructive-клики помечай `unknown`. Состояния и их screenshots сохрани в `raw/refs/states/`. Добавь asset URLs и `assetIds` в `site.json.assets[]`, пути page screenshots — в `pages[].refs`, обнови `summary` и статус `covered | partial | unknown`. Следующую страницу начинай после записи текущей; после прерывания продолжай с первой страницы в статусе `discovered` или `partial`. `raw/site/mcp/` — временный output; финальные screenshots перенеси в `raw/refs/`.

### 03 //#site:assets

Выполни `npx turbo run //#site:assets`. Задача читает `site.json.assets`, скачивает media/fonts/icons в `raw/assets/` и пишет `raw/site/assets.json` с `localPath`, `bytes`, `ok`. `site.json` и `raw/refs/` оставь в текущем состоянии. Критичные ошибки — `[H]`.

### 04 INVENTORY

Собери `prj_design/inventory.json` из `site.json.pages`, `raw/refs/` и `raw/site/assets.json`: pages, UI-паттерны, states, styles, assets, content, responsive, interactions, unknown. Нормализуй состояния. Inventory — только факты.

### 05 PLAN

Собери `prj_design/kit-plan.json` из `inventory.json`: tokens, assets, components (shadcn base, variants, states, props/events, slots, a11y, refs), openQuestions. Для assets бери `nodeId`, `source` из `raw/site/assets.json.localPath`, `localName`, `format`. Для components добавляй `refs` из `site.json.pages[].components[].refs`; при отсутствии ref добавляй `openQuestion`. Сайт даёт факты, план задаёт архитектуру.

### 06 //#prj:check:inventory2kit-plan

Выполни `npx turbo run //#prj:check:inventory2kit-plan`. Ошибки исправь в JSON и повтори.

### 07 REPORT

Обнови `prj_docs/prj_passport.md`: URL, auth mode, page map/audit, assets, inventory/plan/Ajv, source/refs, unknown, open questions. Остановись; `02a-ui-kit` запускает человек.

## Stop Conditions

Остановись и вызови `access`, когда:

- нет `SITE_URL`;
- auth/CAPTCHA/2FA блокируют вход — `[H]`;
- Playwright MCP недоступен;
- лимит `SITE_DEPTH` исчерпан без покрытия — `[H]`/unknown;
- screenshot или ref не записан — `[H]`;
- selected asset не имеет `source` или `source` вне `raw/assets`;
- planned component не имеет refs — `openQuestion`;
- запись `site.json` завершилась ошибкой — стоп;
- `site:assets` вернул критичные ошибки — `[H]`;
- ошибки Ajv/data остаются после исправлений.

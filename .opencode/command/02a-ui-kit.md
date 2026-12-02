---
description: UI-кит, stories и визуальная сверка
agent: dev
---

# Goal

Собрать UI-кит, stories по props и batch-скриншоты по `kit-plan.json`.

# Artifact and Boundaries

UI-кит:
- CSS/TS-токены;
- компоненты и состояния;
- стили и ассеты;
- публичные типы и экспорты.

Stories:
- stories компонентов по props;
- batch-скриншоты для визуальной сверки.

Зона: `packages/tokens`, `packages/ui`, `apps/storybook/stories`, `prj_design`, `prj_docs`.

Гейты: `//#prj:check:kit-plan2assets`, `@repo/ui#ui:check`, `@repo/storybook#storybook:build`.

02a работает по артефактам 01a; Figma/site API и source-факты остаются в 01a.
`apps/storybook` config используй как базу.
Page/scenario stories — вне 02a.
Единственный stage-MD — `prj_docs/prj_passport.md`.
`//#storybook:shots` формирует доказательства для визуальной сверки.

# Skills

Загрузи первым: `access`.

# Key Artifacts

- `packages/tokens/src/tokens.css`, `packages/tokens/src/index.ts` — токены.
- `packages/ui/src/components/`, `packages/ui/src/assets/`, `packages/ui/src/index.ts` — компоненты и экспорты.
- `apps/storybook/stories/` — stories по props.
- `prj_design/asset-manifest.json` — результат копирования ассетов.
- `prj_design/raw/refs/storybook/index.json` + PNG — batch-скриншоты.
- `prj_docs/prj_passport.md` — статусы, решения, openQuestions.

# Roles

- `[T]` turbo-task — детерминированные задачи и гейты.
- `[A]` dev-агент — токены, компоненты, stories, визуальная сверка, отчёт.
- `[M]` MCP filesystem — copy/move бинарных ассетов.
- `[H]` человек — approval плана, openQuestions, просмотр живого Storybook.

# Input

1. `prj_design/kit-plan.json` — approved план и approval в паспорте.
2. `kit-plan.assets[].source` — путь к выбранному файлу внутри `raw/assets`.
3. `kit-plan.components[].refs` — reference-файлы компонентов для сверки.
4. `prj_design/raw/assets/` — выбранные бинарники.
5. `prj_design/raw/refs/` — reference-скриншоты.
6. `prj_docs/prj_passport.md` — approval, статусы, openQuestions.
7. `prj_design/inventory.json` — факты и fixtures.
8. `packages/tokens`, `packages/ui`, `apps/storybook` — база.

# Steps

```text
              +[01]----------------------------------+
              | ASSETS                          [M]  |
              | kit-plan.assets[source] -> target    |
              | packages/ui/src/assets/              |
              | -> prj_design/asset-manifest.json    |
              | //#prj:check:kit-plan2assets         |
              +------------------+-------------------+
                                 |
                                 v
              +[02]----------------------------------+
              | TOKENS                          [A]  |
              | -> packages/tokens/src/tokens.css    |
              | -> packages/tokens/src/index.ts      |
              +------------------+-------------------+
                                 |
                                 v
              +[03]----------------------------------+
              | COMPONENTS                      [A]  |
              | -> packages/ui/src/components/       |
              | -> packages/ui/src/index.ts          |
              +------------------+-------------------+
                                 |
                                 v
              +[04]----------------------------------+
              | STORIES                         [A]  |
              | -> apps/storybook/stories/            |
              | args/argTypes из kit-plan.props       |
              | default + variants/sizes/states       |
              +------------------+-------------------+
                                 |
                                 v
              +[05]----------------------------------+
              | VISUAL CHECK               [T] / [A] |
              | //#storybook:shots                   |
              | -> raw/refs/storybook/index.json      |
              | -> PNG 1440/390                       |
              | сверка с kit-plan.components[].refs  |
              +------------------+-------------------+
                                 |
                                 v
              +[06]----------------------------------+
              | CHECKS                          [T]  |
              | @repo/ui#ui:check                    |
              | @repo/storybook#storybook:build      |
              +------------------+-------------------+
                                 |
                                 v
              +[07]----------------------------------+
              | REPORT                          [A]  |
              | -> prj_docs/prj_passport.md          |
              +--------------------------------------+
```

## Annotations

### 01 ASSETS

Для каждого `selected` asset возьми `nodeId`, `source`, `localName` и `format` из `kit-plan.assets`. `source` должен указывать на файл внутри `raw/assets`.

Через MCP filesystem создай target-каталоги, перенеси существующий target в `prj_design/backups/`, скопируй `source` → `packages/ui/src/assets/<localName>`, проверь файл. `asset-manifest.json` запиши обычным edit, не через MCP. При пустом выборе ассетов запиши пустой массив. Выполни `npx turbo run //#prj:check:kit-plan2assets`.

### 02 TOKENS

Собери `packages/tokens/src/tokens.css` и `packages/tokens/src/index.ts` из `kit-plan.tokens`: primitives, semantic, mapping, themes. Темы оформи через `:root` и `.dark`. Визуальные значения компонентов бери из токенов.

### 03 COMPONENTS

Собери planned-компоненты и `packages/ui/src/index.ts` из `kit-plan.json` и `inventory.json`. Используй shadcn/Base UI по плану: variants, sizes, states, props/events, slots, a11y, поведение. Экраны приложения — вне 02a.

### 04 STORIES

Собери stories в `apps/storybook/stories`: один файл на planned-компонент, CSF3. `args/argTypes` бери из `kit-plan.components[].props`, обязательные props заполняй concrete fixtures из inventory/плана. Покрой default, variants, sizes и states. Planned events оформи через `play`, responsive — через viewport. Локальные ассеты бери из `@repo/ui`.

### 05 VISUAL CHECK

Выполни `npx turbo run //#storybook:shots`. Проверь `prj_design/raw/refs/storybook/index.json`: `complete:true`, `index.json` записан, counts совпадают с planned stories. Открой PNG 1440/390 и сверь с refs из `kit-plan.components[].refs`.

Если для компонента ref отсутствует — добавь `openQuestion`, не подбирай «ближайший» вручную. Исправляй расхождения до 2 циклов, после каждого цикла повторяй shots. Живой Storybook открывает человек.

### 06 CHECKS

Выполни `npx turbo run @repo/ui#ui:check` и `npx turbo run @repo/storybook#storybook:build`. Держи цикл до 3 проходов: ошибки кода → tokens/ui/stories. `storybook:test` выполняй в 08 QA.

### 07 REPORT

Обнови `prj_docs/prj_passport.md`: статусы assets/tokens/components/stories/shots/visual/ui:check/build, решения, openQuestions. Остановись; следующий этап запускает человек.

## Stop Conditions

Остановись и вызови `access`, когда:

- `kit-plan` ждёт approval в паспорте;
- у selected asset нет `source`;
- `source` вне `raw/assets` или target вне `packages/ui/src/assets`;
- выбранный файл отсутствует или пустой;
- MCP filesystem недоступен при selected assets;
- `//#prj:check:kit-plan2assets` вернул errors;
- в плане отсутствуют props/states/fixtures;
- `//#storybook:shots` завершился ошибкой или не записал `index.json`;
- `//#storybook:shots` вернул `complete:false`;
- визуальные расхождения остались после 2 циклов;
- `storybook:build` или `ui:check` падает по config/package/turbo.

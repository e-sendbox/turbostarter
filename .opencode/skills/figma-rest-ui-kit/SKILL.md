---
name: figma-rest-ui-kit
description: 'Методика этапа 01a для Figma REST: чтение дерева, variants/states, interactions/transition, inventory, kit-plan, assets, CSS/TS-токены и критерии качества. Используй при разборе raw Figma JSON, вариантов, состояний и поведения.'
---

# Figma REST → UI kit: методика

Команда 01a задаёт шаги и гейты. Здесь — как читать Figma и принимать решения. Форма результата — `inventory.json`, `kit-plan.json` и `asset-manifest.json`; контракт — `prj_design/README.md`.

## Границы

- Этап 01a: CSS/TS-токены, компоненты, kit-plan.
- Источник: Figma REST API.
- Контракт: `prj_design/README.md`; отчёт: `prj_docs/prj_passport.md`.

## Чтение дерева

- Двигайся от pages к frames, затем к components/component sets и instances.
- У узла смотри: `type`, `name`, `id`, layout, fills, strokes, effects, `cornerRadius`, `children`, `componentPropertyDefinitions`, `interactions`, `transition*`.
- `COMPONENT_SET` — набор вариантов; `COMPONENT` — один вариант; `INSTANCE` — использование с overrides.
- Styles (paint/text/effect) дают повторяемые значения. Raw values в узлах — источник, если style или variable не привязан.
- Bound variables и aliases предпочитай raw-значениям. Без привязки сохраняй значение и помечай пробел.
- Если ответ обрезан по глубине, запрашивай нужные узлы по `id`.

## Варианты и состояния

- Оси `state`/`status`/`interaction` — состояния; `size`/`scale` — размер; `variant`/`type` — вариант.
- Нормализуй значения: `focused`/`focus-visible` → focus; `pressed` → active; `invalid` → error; `busy` → loading.
- Состояние — модификатор базового варианта, а не отдельный компонент.
- Если оси состояний нет, ищи подсказки в именах слоёв, annotations, descriptions. Без подсказок — `unknown`.
- `interactions` читай как trigger → actions → destination/navigation → transition. Отделяй навигацию прототипа от состояния компонента.
- Motion: duration и easing — кандидаты в токены; повторяющиеся значения дедуплицируй.
- Responsive: constraints, layout, min/max, visibility и overrides.
- Content: static/dynamic, slots, text overrides, repeats.

## Токены

- Разделяй primitives (color, type, space, radius, border, shadow, motion) и semantic-роли.
- Одинаковые значения — один токен; алиасы сохраняй как ссылки, а не дублируй.
- Имена — по роли, а не по экрану: `--color-surface`, `--text-body`, `--space-4`.
- Единицы: line-height и opacity — unitless; spacing и radius — px; duration — ms.
- Темы и режимы собирай по modes; для CSS — `:root` и `.dark`, как в `packages/ui/src/styles.css`.
- Значение из raw-вида — тоже кандидат в токен; отмечай источник.

## Компоненты и kit-plan

- `inventory.json` фиксирует факты, `kit-plan.json` — решения; не смешивай.
- Компонент описывай как API: anatomy, variants, states, props/events, slots, a11y; в `kit-plan.components` — componentId, shadcn base, variants, states, props/events, slots, a11y, behavior, tokens, custom/compose.
- Поведение компонента: default, states, interactions, viewports, loading/error/empty.
- Для каждого варианта и состояния фиксируй diff от default, а не полное описание.
- Assets: nodeId, source, localName, format, purpose, status; selected попадает в `asset-manifest.json`.
- Неопределённость формулируй как конкретный вопрос: чего не хватает, где это видно, что заблокировано.

## Критерии качества

- Каждый `var(--...)` имеет определение; каждая тема покрыта.
- Нет дублей токенов с одинаковым значением и ролью.
- Каждый компонент из `inventory.json` имеет запись в `kit-plan.json`; planned-компонент имеет props и states.
- Каждый компонент имеет variants/states, описанные как модификаторы.
- Поведение каждого публичного компонента описано.
- Каждый selected asset имеет localName и target в `asset-manifest.json`.
- Ассеты локальные; временные Figma URL остаются только в raw.
- MD-планов нет: решения только в `kit-plan.json`.
- Поведение либо описано, либо помечено `unknown` с вопросом.

## Источники

- Идеи state→CSS/ARIA, inventory и правил токенов — southleft/skills-for-figma (MIT).
- Типы узлов, `interactions` и `transition*` — Figma REST API docs.
- `play` и критерии stories — Storybook docs.
- Контракт `prj_design` и проверки `ui:check` — локальные для turbo-starter.
- OpenDesign / Figma MCP guide — общая рамка design-to-code; напрямую не используется.

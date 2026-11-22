---
name: figma-rest-ui-kit
description: "Методика этапа 01a для Figma REST: чтение дерева, variants/states, interactions/transition, inventory, token-plan, component-plan, story-plan, CSS-токены и критерии качества. Используй при разборе raw Figma JSON, вариантов, состояний и динамики."
---

# Figma REST → UI kit: методика

Команда 01a задаёт шаги и гейты. Здесь — как читать Figma и принимать решения. Форма результата — `prj_design/README.md`.

## Границы

- Этап 01a: CSS-токены, компоненты, stories компонентов, планы.
- Источник: Figma REST API.
- Контракт: `prj_design/README.md`; отчёт: `prj_docs/prj_passport.md`.
- TS-токены и динамические stories — этап 01b.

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
- Темы и режимы собирай по modes; для CSS — `:root` и `[data-theme]`.
- Значение из raw-вида — тоже кандидат в токен; отмечай источник.

## Компоненты и планы

- Компонент описывай как API: anatomy, variants, states, props/events, slots, a11y.
- Story plan — способ проверить поведение: default, states, interactions через `play`, viewports, loading/error/empty.
- Для каждого варианта и состояния фиксируй diff от default, а не полное описание.
- Asset plan: исходный узел, формат, назначение, локальное имя.
- Неопределённость формулируй как конкретный вопрос: чего не хватает, где это видно, что заблокировано.

## Критерии качества

- Каждый `var(--...)` имеет определение; каждая тема покрыта.
- Нет дублей токенов с одинаковым значением и ролью.
- Каждый компонент имеет variants/states, описанные как модификаторы.
- Каждый публичный компонент имеет story; поведение проверяемо через `play`.
- Ассеты локальные; временные Figma URL остаются только в raw.
- Динамика либо описана, либо помечена `unknown` с вопросом.

## Источники

- Идеи state→CSS/ARIA, inventory и правил токенов — southleft/skills-for-figma (MIT).
- Типы узлов, `interactions` и `transition*` — Figma REST API docs.
- `play` и критерии stories — Storybook docs.
- Контракт `prj_design`, разделение 01a/01b и проверки `ui:build` — локальные для turbo-starter.
- OpenDesign / Figma MCP guide — общая рамка design-to-code; напрямую не используется.

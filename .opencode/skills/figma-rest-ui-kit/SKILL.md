---
name: figma-rest-ui-kit
description: "Методика этапа UI-кита (01a/1b) для Figma REST и site raw: чтение дерева/сырья, variants/states, interactions/transition, inventory, token-plan, component-plan, маппинг на shadcn/ui + Tailwind, CSS/TS-токены и критерии качества. Используй при разборе raw Figma/site JSON, вариантов, состояний и поведения."
---

# UI kit: Figma/site raw → shadcn/ui

Команда UI-кита задаёт шаги и гейты. Здесь — как читать Figma/site raw и принимать решения. Форма результата — `prj_design/README.md`.

## Границы

- Этап UI-кита (01a/1b): CSS/TS-токены, компоненты, планы.
- Источник: Figma REST API или site raw.
- Контракт: `prj_design/README.md`; отчёт: `prj_docs/prj_passport.md`.

## Чтение дерева

- Двигайся от pages к frames, затем к components/component sets и instances.
- Для site raw: pages → DOM/computed styles → CSS rules/variables; variants/states ищи в повторяемых структурах и CSS-правилах.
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
- Поведение компонента: default, states, interactions, viewports, loading/error/empty.
- Для каждого варианта и состояния фиксируй diff от default, а не полное описание.
- Asset plan: исходный узел, формат, назначение, локальное имя.
- Неопределённость формулируй как конкретный вопрос: чего не хватает, где это видно, что заблокировано.

## shadcn/ui: адаптация

- Base содержит shadcn-инфраструктуру в `packages/ui`, но не готовые компоненты. Тема в base — нейтральный fallback, а не дизайн-решение.
- shadcn-компоненты — исходники, а не чёрный ящик: меняй `cva`-варианты, классы, CSS-переменные и `data-*`-стили.
- Дизайн из Figma/site raw — источник истины; shadcn — каркас поведения и доступности.
- Состояния не становятся отдельными компонентами. `hover`, `focus-visible`, `active`, `disabled`, `loading`, `selected` — это CSS-псевдоклассы и ARIA/`data-*`-атрибуты.
- Сначала используй готовый shadcn-компонент и его варианты. Если анатомия дизайна сильно отличается — кастомизируй исходник или собери свой компонент на Base UI. shadcn — стартовая точка, не ограничение.

Маппинг дизайна в план:

| Дизайн | shadcn |
| --- | --- |
| компонент | базовый shadcn-компонент |
| visual variant | `cva` variant |
| size | `cva` size |
| hover | `:hover` |
| keyboard focus | `:focus-visible` |
| click/pressed | `:active` |
| disabled | `disabled` / `aria-disabled` |
| loading | `data-loading` + Spinner/disabled |
| selected/toggle | `aria-pressed` / `data-state` |
| motion | transition duration/easing tokens |

Правила:

- Токены дизайна маппятся в CSS-переменные `packages/tokens` и в shadcn-переменные `packages/ui/src/styles.css`; компоненты используют только семантические классы.
- Если у роли дизайна нет shadcn-аналога, добавляй свою переменную и `@theme`-маппинг.
- Сырые цвета и px в компонентах запрещены; `design:check` должен проходить.
- Состояние без подтверждения из raw — `unknown` и конкретный вопрос человеку.
- Для сложных компонентов (Dialog, Select, Tabs, Tooltip, Checkbox, Switch) стилизуй `data-state`/`data-highlighted`/`data-disabled`/`aria-*`, которые даёт Base UI.

## Критерии качества

- Каждый `var(--...)` имеет определение; каждая тема покрыта.
- Нет дублей токенов с одинаковым значением и ролью.
- Каждый компонент имеет variants/states, описанные как модификаторы.
- Поведение каждого публичного компонента описано.
- Ассеты локальные; временные Figma URL остаются только в raw.
- Поведение либо описано, либо помечено `unknown` с вопросом.
- Все визуальные значения — через токены/shadcn-переменные; `design:check` проходит.
- Компонент использует shadcn-базу или обоснован как custom на Base UI.
- Состояния описаны как CSS/ARIA и проверены в Storybook.

## Источники

- Идеи state→CSS/ARIA, inventory и правил токенов — southleft/skills-for-figma (MIT).
- Типы узлов, `interactions` и `transition*` — Figma REST API docs.
- `play` и критерии stories — Storybook docs.
- Контракт `prj_design` и проверки `ui:build` — локальные для turbo-starter.
- OpenDesign / Figma MCP guide — общая рамка design-to-code; напрямую не используется.

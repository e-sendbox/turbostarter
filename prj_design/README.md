# Project design

Входные данные и планы дизайна проекта. Заполняется на этапе UI-кита (01a/1b).

## Файлы

| Файл                | Что внутри                                                   |
| ------------------- | ------------------------------------------------------------ |
| `inventory.json`    | фреймы, тексты, стили, компоненты, варианты, состояния, interactions, motion, responsive, content |
| `token-plan.md`     | токены: цвета, типографика, отступы, motion/state/theme; маппинг в shadcn/Tailwind                |
| `asset-plan.md`     | изображения, шрифты, видео/Lottie                                                                 |
| `component-plan.md` | компоненты: shadcn-база, варианты, состояния, props/events, поведение, a11y                       |
| `asset-manifest.json` | source/target/localName для скопированных ассетов                                             |
| `raw/figma.json`    | сырой ответ Figma REST API                                   |
| `raw/assets/`       | сырые ассеты из Figma                                        |

`raw/` не коммитится. Планы, `inventory.json` и `asset-manifest.json` коммитятся.

## Шаблон плана

```markdown
## План

Что входит в артефакт и как он устроен.

## Открыто

Вопросы к человеку.
```

> Пример, не инструкция:
> Button: варианты, состояния, disabled, focus.

## shadcn/Tailwind

- `token-plan.md` фиксирует маппинг: источник → токен → shadcn-переменная → Tailwind theme.
- `component-plan.md` фиксирует маппинг: компонент дизайна → shadcn base → variant/size → состояния → токены → custom/compose.
- Состояния (`hover`, `focus-visible`, `active`, `disabled`, `loading`, `selected`) описываются как CSS/ARIA, а не как отдельные компоненты.
- Если дизайн не совпадает с анатомией shadcn — кастомизация исходника или custom-компонент на Base UI.
- Визуальные значения в компонентах — только через токены; сырые цвета и px запрещены.

## Источник

- Figma REST API (01a) или site raw (1b, позже).
- `FIGMA_TOKEN` — переменная окружения.
- `FIGMA_FILE_KEY` — переменная окружения.
- Проверка: 01a проверяет `FIGMA_TOKEN` и `FIGMA_FILE_KEY`.

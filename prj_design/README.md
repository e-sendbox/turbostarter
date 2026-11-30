# Project design

Входные данные и планы дизайна проекта. Заполняется на этапе UI-кита (01a).

## Файлы

| Файл                | Что внутри                                                   |
| ------------------- | ------------------------------------------------------------ |
| `inventory.json`    | фреймы, тексты, стили, компоненты, варианты, состояния, interactions, motion, responsive, content |
| `token-plan.md`     | токены: цвета, типографика, отступы, motion/state/theme; маппинг в shadcn/Tailwind                |
| `asset-plan.md`     | изображения, шрифты, видео/Lottie                                                                 |
| `component-plan.md` | компоненты: shadcn-база, варианты, состояния, props/events, поведение, a11y                       |
| `asset-manifest.json` | source/target/localName для скопированных ассетов                                             |
| `raw/figma.json`    | сырой ответ Figma REST API                                   |
| `raw/styles.json`   | метаданные стилей Figma                                      |
| `raw/styles-nodes.json` | значения стилей по `node_id`                             |
| `raw/image-fills.json` | карта imageRef → URL                                     |
| `raw/exports.json`  | узлы с `exportSettings`                                      |
| `raw/fetch-summary.json` | итог загрузки и warnings                                |
| `raw/variables.json` | переменные Figma, если `FIGMA_FETCH_VARIABLES=1`           |
| `raw/assets/`       | сырые ассеты и превью из Figma                               |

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

- Figma REST API (01a).
- `FIGMA_TOKEN` — переменная окружения.
- `FIGMA_FILE_KEY` — переменная окружения или аргумент чата.
- `01a` проверяет `FIGMA_TOKEN` задачей `//#check:figma-token`, `FIGMA_FILE_KEY` — при запуске `//#figma:pull`.

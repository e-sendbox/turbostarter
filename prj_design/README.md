# Project design

Входные данные и планы дизайна проекта. Заполняется на этапе 01a.

## Файлы

| Файл                | Что внутри                                                   |
| ------------------- | ------------------------------------------------------------ |
| `inventory.json`    | фреймы, тексты, стили, компоненты, варианты, состояния, interactions, motion, responsive, content |
| `token-plan.md`     | токены: цвета, типографика, отступы, motion/state/theme                                           |
| `asset-plan.md`     | изображения, шрифты, видео/Lottie                                                                 |
| `component-plan.md` | компоненты: варианты, состояния, props/events, поведение, a11y                                    |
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

## Источник

- Только Figma REST API.
- `FIGMA_TOKEN` — переменная окружения.
- `FIGMA_FILE_KEY` — переменная окружения.
- Проверка: этап 01a проверяет `FIGMA_TOKEN` и `FIGMA_FILE_KEY`.

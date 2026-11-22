# Project design

Входные данные и планы дизайна проекта. Заполняется на этапе 01a.

## Файлы

| Файл                | Что внутри                                                   |
| ------------------- | ------------------------------------------------------------ |
| `inventory.json`    | фреймы, тексты, стили, компоненты, варианты, состояния, interactions, motion, responsive, content |
| `token-plan.md`     | токены: цвета, типографика, отступы, motion/state/theme                                           |
| `asset-plan.md`     | изображения, шрифты, видео/Lottie                                                                 |
| `component-plan.md` | компоненты: варианты, состояния, props/events, динамика, a11y                                     |
| `story-plan.md`     | stories: компоненты, экраны, состояния, play-интеракции, viewports, loading/error/empty            |
| `raw/figma.json`    | сырой ответ Figma REST API                                   |
| `raw/assets/`       | сырые ассеты из Figma                                        |

`raw/` не коммитится. Планы и `inventory.json` коммитятся.

## Источник

- Только Figma REST API.
- `FIGMA_TOKEN` — переменная окружения.
- `FIGMA_FILE_KEY` — переменная окружения.
- Проверка: этап 01a проверяет `FIGMA_TOKEN` и `FIGMA_FILE_KEY`.

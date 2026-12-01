---
name: site-source
description: "Методика исследования интерфейса по rendered-состоянию: page/component coverage, состояния, токены, ассеты, a11y. Используй, когда UI-кит готовится по работающему интерфейсу."
---

# Site → UI kit: методика

Изучай rendered UI: страницы, состояния, DOM, computed styles, a11y, ассеты. Интерфейс — источник фактов; кит строится заново.

## Принципы

- Иди по page-templates, не по каждому экземпляру.
- Снимай уникальные treatments.
- DOM и computed styles — evidence, не паттерн.
- Незакрытое помечай `unknown`.

## Page coverage

```text
Page
- URL, title, template
- viewports: desktop, mobile
- sections: header, main, footer
- components: ...
- states/interactions: ...
- content: static/dynamic, empty/error/loading
- assets: images, icons, fonts
- responsive differences
- a11y: roles, labels, keyboard, focus
- status: covered | partial | unknown
```

## Component coverage

```text
Component
- name, pages where seen
- variants: size, color, type
- states: default, hover, focus, active, disabled, loading, error, empty, selected
- content limits: long text, many items, overflow
- responsive behavior
- a11y: role, name, keyboard, focus
- tokens: color, type, space, radius
- status: covered | partial | unknown
```

## Done rule

Страница исследована достаточно, когда:

- все видимые секции привязаны к компоненту или помечены `unknown`/`deferred`;
- у каждого интерактивного элемента есть default и хотя бы один state, или `unknown`;
- сняты desktop и mobile;
- ассеты учтены;
- в coverage нет пустых клеток.

Только после этого — следующая страница.

## Категории для ориентира

Global, navigation, forms, buttons, headings, blocks, lists, interactive, media, messaging, colors, motion.

## Источники

- Interface Inventory — Brad Frost.
- Content inventory — NN/g.
- Component state/a11y matrices — design system audit practice.
- Atomic Design: atoms → molecules → organisms → templates → pages.

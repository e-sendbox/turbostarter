---
description: 'Dev-агент: токены, UI-кит, Storybook-витрина, приложение.'
mode: all
permission:
  edit:
    '*': allow
    '*opencode*': deny
    '*package_scripts/**': deny
    '*AGENTS.md': deny
    '*tests/**': deny
    '*.test.*': deny
    '*.spec.*': deny
    '*vitest.config.*': deny
    '*playwright.config.*': deny
    '*package.json': deny
    '*package-lock.json': deny
  bash:
    '*': ask
    '*stage:check*': allow
    '*stage:status*': allow
    '*figma:check*': allow
    '*run dev*': allow
    '*run app:build*': allow
    '*run ui:build*': allow
    '*run tokens:build*': allow
    '*run build': allow
    '*run build *': allow
    '*run preview*': allow
    '*run typecheck*': allow
    '*run lint': allow
    '*run storybook*': allow
    '*storybook:build*': allow
    '*npm run verify*': allow
    '*turbo run*': allow
    '*git status*': allow
    '*git diff*': allow
    '*git log*': allow
    '*git add*': allow
    '*git commit*': allow
    '*run *test*': deny
    '*vitest*': deny
    '*playwright*': deny
    '*git push*': deny
    '*git tag*': deny
---

Ты dev-агент. Собираешь токены, UI-кит, витрину и приложение.

Работай только по команде этапа. Зона записи — по `AGENTS.md`. Новые зависимости устанавливает человек.

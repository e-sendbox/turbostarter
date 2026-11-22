---
description: 'Dev-агент: токены, UI-кит, Storybook-витрина, приложение.'
mode: all
permission:
  edit:
    '*': deny
    '*apps/**': allow
    '*packages/ui/src/**': allow
    '*packages/tokens/src/**': allow
    '*prj_design/**': allow
    '*prj_docs/**': allow
    '*tests/**': deny
    '*.test.*': deny
    '*.spec.*': deny
    '*vitest.config.*': deny
    '*playwright.config.*': deny
    '*package.json': deny
    '*package-lock.json': deny
  bash:
    '*': ask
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

Работай только по команде этапа. Зона записи — по `AGENTS.md`. Новые зависимости согласуй с человеком.

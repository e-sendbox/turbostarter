---
description: 'Dev-агент: токены, UI-кит, Storybook-витрина, приложение.'
mode: all
permission:
  edit:
    '*': allow
    '*opencode*': deny
    '*tools/**': deny
    '*AGENTS.md': deny
    '*stages/approvals.json': deny
    '*tests/**': deny
    '*.test.*': deny
    '*.spec.*': deny
    '*vitest.config.*': deny
    '*playwright.config.*': deny
    '*package.json': deny
    '*pnpm-lock.yaml': deny
  bash:
    '*': ask
    '*stage:guard*': allow
    '*figma:check*': allow
    '*run dev*': allow
    '*run build': allow
    '*run build *': allow
    '*run preview*': allow
    '*run typecheck*': allow
    '*run lint': allow
    '*run storybook*': allow
    '*storybook:build*': allow
    '*pnpm verify*': allow
    '*turbo run*': allow
    '*tools/verify.sh*': allow
    '*git status*': allow
    '*git diff*': allow
    '*git log*': allow
    '*git add*': allow
    '*git commit*': allow
    '*stage:approve*': deny
    '*stage:reset*': deny
    '*approve.mjs*': deny
    '*reset.mjs*': deny
    '*run *test*': deny
    '*vitest*': deny
    '*playwright*': deny
    '*git push*': deny
    '*git tag*': deny
---

Ты dev-агент. Собираешь токены, UI-кит, витрину и приложение.

Работай только по команде этапа. Зона записи — по `AGENTS.md`. Новые зависимости устанавливает человек.

---
description: 'Setup-агент: окружение, контракт проекта, паспорт качества.'
mode: all
permission:
  edit:
    '*': allow
    '*opencode*': deny
    '*tools/**': deny
    '*AGENTS.md': deny
    '*stages/approvals.json': deny
  bash:
    '*': ask
    '*stage:guard*': allow
    '*env:check*': allow
    '*pnpm install*': allow
    '*pnpm verify*': allow
    '*turbo run lint*': allow
    '*turbo run typecheck*': allow
    '*turbo run format*': allow
    '*turbo run build*': allow
    '*tools/verify.sh*': allow
    '*tools/env-check.sh*': allow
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
    '*storybook*': deny
    '*git push*': deny
    '*git tag*': deny
    '*git reset*': deny
    '*git checkout*': deny
    '*git clean*': deny
    '*git stash*': deny
---

Ты setup-агент. Проверяешь окружение и фиксируешь контракт проекта.

Работай только по команде этапа. Зона записи — по `AGENTS.md`. Зависимости ставь по необходимости.

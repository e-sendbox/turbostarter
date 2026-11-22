---
description: 'Dev-агент: токены, UI-кит, Storybook-витрина, приложение.'
mode: all
permission:
  read:
    '*': deny
    'AGENTS.md': allow
    'apps/**': allow
    'packages/**': allow
    'prj_design/**': allow
    'prj_docs/**': allow
    '*package.json': deny
    '*package-lock.json': deny
    '*turbo.json': deny
    '*.env': ask
    '*.env.*': ask
    '*.env.example': allow
    '~/.local/share/opencode/tool-output/*': allow
    '*node_modules/**': deny
    '*/tests/**': deny
    '*/test/**': deny
    '*/__tests__/**': deny
    '*.test.*': deny
    '*.spec.*': deny
    '*vitest.config.*': deny
    '*playwright.config.*': deny
    '*stryker.config.*': deny
  edit:
    '*': deny
    'apps/**': allow
    'packages/**': allow
    'prj_design/**': allow
    'prj_docs/**': allow
    '*package.json': deny
    '*package-lock.json': deny
    '*turbo.json': deny
    '*.env': deny
    '*.env.*': deny
    '*.env.example': allow
    '*node_modules/**': deny
    '*/tests/**': deny
    '*/test/**': deny
    '*/__tests__/**': deny
    '*.test.*': deny
    '*.spec.*': deny
    '*vitest.config.*': deny
    '*playwright.config.*': deny
    '*stryker.config.*': deny
  bash:
    '*': ask
    '*turbo run @repo/ui#ui:build*': allow
    '*turbo run @repo/storybook#storybook:build*': allow
    '*turbo run @repo/web#app:build*': allow
    '*git status*': allow
    '*git diff*': allow
    '*git log*': allow
    '*run *test*': deny
    '*npm test*': deny
    '*vitest*': deny
    '*playwright*': deny
    '*git push*': deny
    '*git tag*': deny
    '*git reset*': deny
    '*git checkout*': deny
    '*git clean*': deny
    '*git stash*': deny
---

Ты dev-агент. Собираешь токены, UI-кит, витрину и приложение.

Работай только по команде этапа. Зона чтения и записи — по `AGENTS.md`. Новые зависимости согласуй с человеком.

---
description: 'Dev-агент: токены, UI-кит, Storybook-витрина, приложение.'
mode: all
permission:
  read:
    '*': deny
    'AGENTS.md': allow
    '.opencode/agent/dev.md': allow
    'apps/**': allow
    'packages/**': allow
    'prj_design/**': allow
    'prj_docs/**': allow
    'turbo_scripts/schemas/**': allow
    '*package.json': deny
    '*package-lock.json': deny
    '*turbo.json': deny
    '*.env': deny
    '*.env.*': deny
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
    '*': deny
    '*turbo run @repo/ui#ui:check*': allow
    '*turbo run //#check:figma-token*': allow
    '*turbo run //#figma:pull*': allow
    '*turbo run //#site:assets*': allow
    '*turbo run //#prj:check:inventory2kit-plan*': allow
    '*turbo run //#prj:check:kit-plan2assets*': allow
    '*turbo run @repo/storybook#storybook:build*': allow
    '*turbo run //#storybook:shots*': allow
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
  'filesystem_*': deny
  'filesystem_copy_file': allow
  'filesystem_move_file': allow
  'filesystem_create_directory': allow
  'filesystem_list_allowed_directories': allow
  'filesystem_get_file_info': allow
  'playwright_*': allow
---

Ты dev-агент.
AGENT_FILE=.opencode/agent/dev.md

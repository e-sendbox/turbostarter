#!/usr/bin/env bash
set -euo pipefail

fail=0

check_command() {
  local name="$1"

  if command -v "$name" >/dev/null 2>&1; then
    echo "ok: $name $("$name" --version 2>/dev/null | head -n 1)"
  else
    echo "нет: $name"
    fail=1
  fi
}

check_command node
check_command pnpm
check_command git

if command -v node >/dev/null 2>&1; then
  node -e '
    const [major, minor] = process.versions.node.split(".").map(Number);
    const ok = major > 22 || (major === 22 && minor >= 12);
    if (!ok) {
      console.error(`нет: нужен Node >=22.12, сейчас ${process.versions.node}`);
      process.exit(1);
    }
    console.log(`ok: Node ${process.versions.node} подходит`);
  ' || fail=1
fi

if [[ "${1:-}" == "--require-browsers" ]]; then
  browsers="${PLAYWRIGHT_BROWSERS_PATH:-$HOME/.cache/ms-playwright}"

  if compgen -G "$browsers/chromium-*" >/dev/null; then
    echo "ok: chromium найден в $browsers"
  else
    echo "нет: chromium. Запусти: pnpm browsers:install"
    fail=1
  fi
fi

if [[ "$fail" -ne 0 ]]; then
  exit 1
fi

echo "Окружение в порядке."

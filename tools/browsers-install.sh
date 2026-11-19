#!/usr/bin/env bash
set -euo pipefail

pnpm --filter @repo/web exec playwright install chromium

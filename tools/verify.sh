#!/usr/bin/env bash
set -euo pipefail

pnpm exec turbo run lint typecheck format:check build

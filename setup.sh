#!/usr/bin/env bash
# =============================================================================
# turbo-starter: setup.sh
# =============================================================================

# Порядок выполнения:
# 1. Инсталляция
# R1. Целостность установки
# R2. Совместимость версий
# R5. Доступность исполняемых файлов
# R3. Подключение
# R4. Корректность конфигурации
# R6. Доступность ресурсов
# 2. Итог

# =============================================================================
# 1. ИНСТАЛЛЯЦИЯ
# =============================================================================

##################################################################
# 1.1. Проверка предусловий: ОС Linux, node>= 22.13, npm 10.x, git

if [ "$(uname -s)" != "Linux" ]; then
	printf 'Ошибка: требуется Linux.\n' >&2
	exit 2
fi

for cmd in node npm git npx; do
	if ! command -v "$cmd" >/dev/null 2>&1; then
		printf 'Ошибка: команда не найдена: %s\n' "$cmd" >&2
		exit 2
	fi
done

if ! node -e 'const [major, minor] = process.versions.node.split(".").map(Number); process.exit(major > 22 || (major === 22 && minor >= 13) ? 0 : 1)'; then
	printf 'Ошибка: нужен Node.js >= 22.13. Текущая версия: %s\n' "$(node --version)" >&2
	exit 2
fi

npm_major="$(npm --version | cut -d. -f1)"
if [ "$npm_major" -ne 10 ]; then
	printf 'Ошибка: нужен npm 10.x. Текущая версия: %s\n' "$(npm --version)" >&2
	exit 2
fi

##################################################################
# 1.2. Установка/доустановка npm-зависимостей
#	- npm CLI: turbo, vite, vitest, playwright CLI, stryker, knip, eslint, tsc, prettier,
#	storybook, shadcn, tailwindcss, http-server.
#	- Native-пакеты npm: @tailwindcss/oxide, @turbo/linux-64, rolldown, oxc, esbuild,
#	 lightningcss, parcel watcher.

if ! npm install --no-audit --no-fund; then
	printf 'Ошибка: не удалось установить npm-зависимости.\n' >&2
	exit 3
fi

##################################################################
# 1.3. Установка инструментов
#   - chromium

if ! npx playwright install chromium; then
printf 'Ошибка: не удалось установить Chromium для Playwright.\n' >&2
exit 4
fi


# =============================================================================

# =============================================================================
# R1. ВАЛИДАЦИЯ ЦЕЛОСТНОСТИ УСТАНОВКИ
# =============================================================================

##################################################################
# R1.1. Согласованность package.json и package-lock.json
if ! npm ci --dry-run --no-audit --no-fund; then
	printf 'Ошибка: package.json и package-lock.json не согласованы.\n' >&2
	exit 5
fi

##################################################################
# R1.2. Локальные CLI-бинарники
#	- все проектные CLI должны быть в корневом node_modules/.bin

direct_clis="turbo vite vitest playwright stryker knip eslint tsc prettier storybook shadcn tailwindcss http-server cn"

for cli in $direct_clis; do
	if [ ! -x "node_modules/.bin/$cli" ]; then
		printf 'Ошибка: отсутствует локальный CLI: %s\n' "$cli" >&2
		exit 5
	fi
done

##################################################################
# R1.3. Браузерные бинарники Playwright

if ! browser_revisions="$(node -e '
const browsers = require("./node_modules/playwright-core/browsers.json").browsers;
const wanted = new Set(["chromium", "chromium-headless-shell", "ffmpeg"]);

for (const browser of browsers) {
  if (wanted.has(browser.name)) {
    console.log(`${browser.name} ${browser.revision}`);
  }
}
')"; then
	printf 'Ошибка: не удалось прочитать версии браузеров Playwright.\n' >&2
	exit 5
fi

if [ -z "$browser_revisions" ]; then
	printf 'Ошибка: Playwright не вернул список браузеров.\n' >&2
	exit 5
fi

playwright_cache="${HOME}/.cache/ms-playwright"

while IFS=' ' read -r browser revision; do
	case "$browser" in
		chromium)
			cache_name="chromium-${revision}"
			;;
		chromium-headless-shell)
			cache_name="chromium_headless_shell-${revision}"
			;;
		ffmpeg)
			cache_name="ffmpeg-${revision}"
			;;
		*)
			continue
			;;
	esac

	if [ ! -f "$playwright_cache/$cache_name/INSTALLATION_COMPLETE" ]; then
		printf 'Ошибка: не найден браузерный бинарник Playwright: %s\n' "$playwright_cache/$cache_name" >&2
		exit 5
	fi
done <<< "$browser_revisions"



# =============================================================================
# R2. ВАЛИДАЦИЯ СОВМЕСТИМОСТИ ВЕРСИЙ
# =============================================================================

##################################################################
# R2.1. Полный npm-граф: целостность и дубли
npm_ls_json="$(npm ls --all --json 2>/dev/null || true)"
node_status=0

printf '%s' "$npm_ls_json" | node -e '
let raw = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => (raw += chunk));
process.stdin.on("end", () => {
let tree;
try {
tree = JSON.parse(raw);
} catch {
process.exit(2);
}

const fs = require("node:fs");
const path = require("node:path");
const rootManifest = JSON.parse(fs.readFileSync("package.json", "utf8"));
const workspaceDirs = new Set(["."]);

for (const pattern of rootManifest.workspaces || []) {
for (const dir of fs.globSync(pattern)) {
if (fs.existsSync(path.join(dir, "package.json"))) workspaceDirs.add(dir);
}
}

const workspaceNames = new Set();
const depCounts = new Map();

for (const dir of workspaceDirs) {
const manifest = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
if (typeof manifest.name === "string") workspaceNames.add(manifest.name);
const deps = {
...(manifest.dependencies || {}),
...(manifest.devDependencies || {}),
...(manifest.optionalDependencies || {})
};
for (const name of Object.keys(deps)) depCounts.set(name, (depCounts.get(name) || 0) + 1);
}

const critical = new Set();
for (const [name, count] of depCounts) {
if (count > 1 && !workspaceNames.has(name)) critical.add(name);
}

const problems = Array.isArray(tree.problems) ? tree.problems : [];
const groups = { missing: [], invalid: [], peer: [], extraneous: [], unknown: [] };

for (const problem of problems) {
if (/^(missing:|UNMET DEPENDENCY)/i.test(problem)) {
groups.missing.push(problem);
} else if (/^invalid:/i.test(problem)) {
groups.invalid.push(problem);
} else if (/^(UNMET PEER DEPENDENCY|peer dep missing)/i.test(problem)) {
groups.peer.push(problem);
} else if (/^extraneous:/i.test(problem)) {
groups.extraneous.push(problem);
} else if (/^(UNMET OPTIONAL DEPENDENCY|overridden:)/i.test(problem)) {
continue;
} else {
groups.unknown.push(problem);
}
}

const versions = new Map();
function walk(node) {
for (const [name, child] of Object.entries(node.dependencies || {})) {
if (critical.has(name) && child && typeof child.version === "string") {
if (!versions.has(name)) versions.set(name, new Set());
versions.get(name).add(child.version);
}
if (child) walk(child);
}
}
walk(tree);

const duplicateVersions = [];
for (const [name, set] of versions) {
if (set.size > 1) duplicateVersions.push(`${name}: ${[...set].join(", ")}`);
}

const failures = [
["missing", groups.missing],
["invalid", groups.invalid],
["peer", groups.peer],
["unknown", groups.unknown],
["критичные версии", duplicateVersions]
].filter(([, items]) => items.length > 0);

if (groups.extraneous.length > 0) {
console.error(`Предупреждение npm-графа: extraneous (${groups.extraneous.length})`);
for (const item of groups.extraneous) console.error(`  ${item}`);
}

if (failures.length > 0) {
for (const [label, items] of failures) {
console.error(`Ошибка npm-графа: ${label} (${items.length})`);
for (const item of items) console.error(`  ${item}`);
}
process.exit(1);
}
});
' || node_status=$?

if [ "$node_status" -eq 1 ]; then
printf 'Ошибка: npm-граф неполон или содержит несовместимые пакеты.\n' >&2
exit 5
fi

if [ "$node_status" -ne 0 ]; then
printf 'Ошибка: не удалось проверить npm-граф.\n' >&2
exit 5
fi


# R2.2. Точные семейства версий
#   - storybook + react-vite + addons
#   - vitest + @vitest/coverage-v8
#   - @stryker-mutator/core + vitest-runner
#   - tailwindcss + @tailwindcss/cli + @tailwindcss/vite
#
# R2.3. Пары host/plugin
#   - @tailwindcss/vite + vite
#   - @storybook/react-vite + storybook + vite
#   - @vitest/coverage-v8 + vitest
#   - @stryker-mutator/vitest-runner + vitest
#
# R2.4. React/UI-стек
#   - react + react-dom
#   - @base-ui/react + lucide-react
# =============================================================================



# =============================================================================
# R3. ВАЛИДАЦИЯ ПОДКЛЮЧЕНИЯ
# =============================================================================
# R3.1. TypeScript: imports, exports, aliases
#   - npm run typecheck
#
# R3.2. Vite/React/CSS
#   - npm run app:build
#
# R3.3. Storybook/Tailwind
#   - npm run storybook:build
#
# R3.4. shadcn aliases и paths
#   - npx shadcn info --json
#
# R3.5. UI-гейты
#   - npm run tailwind:check
#   - npm run css:check
#   - npm run exports:check
# =============================================================================

# =============================================================================
# R4. ВАЛИДАЦИЯ КОРРЕКТНОСТИ КОНФИГУРАЦИИ
# =============================================================================
# R4.1. JSON-конфиги
#   - package.json
#   - package-lock.json
#   - turbo.json
#   - components.json
#   - knip.json
#
# R4.2. TypeScript/ESLint
#   - npm run typecheck
#   - npm run lint
#
# R4.3. Vite/Storybook/Tailwind
#   - npm run app:build
#   - npm run storybook:build
#   - npm run tailwind:check
#
# R4.4. Test configs
#   - npx vitest run
#   - npm run build:test:e2e
#
# R4.5. Stryker
#   - проверить загрузку конфига
#   - mutation в setup не запускать
# =============================================================================

# =============================================================================
# R5. ВАЛИДАЦИЯ ДОСТУПНОСТИ ИСПОЛНЯЕМЫХ ФАЙЛОВ
# =============================================================================
# R5.1. Внешние команды
#   - command -v node npm git opencode
#
# R5.2. Локальные CLI
#   - npx --no-install turbo --version
#   - vite
#   - vitest
#   - playwright
#   - stryker
#   - knip
#   - eslint
#   - tsc
#   - prettier
#   - storybook
#   - shadcn
#   - tailwindcss
#   - http-server
#
# R5.3. Браузер
#   - npx playwright --version
#   - ls ~/.cache/ms-playwright
# =============================================================================

# =============================================================================
# R6. ВАЛИДАЦИЯ ДОСТУПНОСТИ РЕСУРСОВ
# =============================================================================
# R6.1. Порты
#   - 5173
#   - 6006
#   - 4173
#   - 6007
#   - ss или lsof, если доступны
#
# R6.2. Env
#   - FIGMA_TOKEN: set/MISSING, значение не печатать
#
# R6.3. Пути и права
#   - prj_design/raw
#   - prj_design/backups
#   - packages/ui/src/assets
#   - test -r / test -w
#
# R6.4. Сеть
#   - отдельно не проверять
#   - установка npm уже проверяет доступ к registry
# =============================================================================

# =============================================================================
# 2. ИТОГ
# =============================================================================
# 2.1. Статус
#   - установка: ok/fail
#   - R1-R6: ok/fail
#
# 2.2. Следующие шаги
#   - npm run dev
#   - npm run storybook
#   - opencode
#
# 2.3. Exit code
#   - 0 успех
#   - 2 окружение/версии
#   - 3 установка
#   - 4 браузер
#   - 5 проверки
# =============================================================================

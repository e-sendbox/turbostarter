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
# 1.1. Preflight: среда, предусловия, файловая система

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

node_version="$(node --version 2>/dev/null || printf 'MISSING')"
npm_version="$(npm --version 2>/dev/null || printf 'MISSING')"
git_version="$(git --version 2>/dev/null || printf 'MISSING')"
npx_version="$(npx --version 2>/dev/null || printf 'MISSING')"

if ! node -e 'const [major, minor] = process.versions.node.split(".").map(Number); process.exit(major > 22 || (major === 22 && minor >= 13) ? 0 : 1)'; then
	printf 'Ошибка: нужен Node.js >= 22.13. Текущая версия: %s\n' "$node_version" >&2
	exit 2
fi

npm_major="$(npm --version | cut -d. -f1)"
if [ "$npm_major" -ne 10 ]; then
	printf 'Ошибка: нужен npm 10.x. Текущая версия: %s\n' "$npm_version" >&2
	exit 2
fi

repo_root="$(pwd -P)"
repo_real="$(realpath . 2>/dev/null || printf '%s' "$repo_root")"

os_name="unknown"
os_version="unknown"
if [ -r /etc/os-release ]; then
	os_name="$(. /etc/os-release 2>/dev/null && printf '%s' "${PRETTY_NAME:-unknown}")"
	os_version="$(. /etc/os-release 2>/dev/null && printf '%s' "${VERSION_ID:-unknown}")"
fi

is_wsl=0
if [ -n "${WSL_DISTRO_NAME:-}" ] || grep -qi microsoft /proc/version 2>/dev/null; then
	is_wsl=1
fi

if [ "$is_wsl" -eq 1 ] && ! command -v findmnt >/dev/null 2>&1; then
	printf 'Ошибка: для WSL нужен findmnt.\n' >&2
	exit 2
fi

fs_type="unknown"
fs_source="unknown"
fs_target="unknown"
if command -v findmnt >/dev/null 2>&1; then
	fs_line="$(findmnt -no FSTYPE,SOURCE,TARGET -T "$repo_real" 2>/dev/null || true)"
	if [ -n "$fs_line" ]; then
		read -r fs_type fs_source fs_target <<< "$fs_line"
	fi
fi

is_9p=0
if [ "$fs_type" = "9p" ]; then
	is_9p=1
fi

if [ "$is_wsl" -eq 1 ] && [ "$is_9p" -eq 1 ] && ! command -v rsync >/dev/null 2>&1; then
	printf 'Ошибка: для WSL+9p нужен rsync.\n' >&2
	exit 2
fi

if [ "$is_wsl" -eq 1 ] && [ "$is_9p" -eq 1 ] && ! command -v realpath >/dev/null 2>&1; then
	printf 'Ошибка: для WSL+9p нужен realpath.\n' >&2
	exit 2
fi

shell_path="${SHELL:-unknown}"
shell_name="$(ps -p $$ -o comm= 2>/dev/null | tr -d ' ' || true)"
shell_name="${shell_name:-unknown}"
bash_version="${BASH_VERSION:-unknown}"
home_free="$(df -h "$HOME" 2>/dev/null | tail -n 1 || true)"

if [ "$is_wsl" -eq 1 ]; then
	wsl_label="yes"
else
	wsl_label="no"
fi
if [ "$is_9p" -eq 1 ]; then
	ninep_label="yes"
else
	ninep_label="no"
fi

printf '\nСреда:\n'
printf '  ОС: %s (%s)\n' "$os_name" "$os_version"
printf '  Kernel: %s\n' "$(uname -r)"
printf '  Arch: %s\n' "$(uname -m)"
printf '  WSL: %s\n' "$wsl_label"
if [ -n "${WSL_DISTRO_NAME:-}" ]; then
	printf '  WSL distro: %s\n' "$WSL_DISTRO_NAME"
fi
if [ -n "${WSL_INTEROP:-}" ]; then
	printf '  WSL_INTEROP: %s\n' "$WSL_INTEROP"
fi
printf '  Shell: %s (%s, %s)\n' "$shell_path" "$shell_name" "$bash_version"
printf '  Repo: %s\n' "$repo_real"
printf '  FS: %s (%s -> %s)\n' "$fs_type" "$fs_source" "$fs_target"
printf '  9p: %s\n' "$ninep_label"
printf '  Node: %s\n' "$node_version"
printf '  npm: %s\n' "$npm_version"
printf '  git: %s\n' "$git_version"
printf '  npx: %s\n' "$npx_version"
printf '  Home free: %s\n' "$home_free"
printf '  Инструменты:\n'
for tool in rsync tar findmnt df realpath ps; do
	if command -v "$tool" >/dev/null 2>&1; then
		printf '    %s: %s\n' "$tool" "$(command -v "$tool")"
	else
		printf '    %s: MISSING\n' "$tool"
	fi
done

if [ "$is_wsl" -eq 0 ] && [ "$is_9p" -eq 1 ]; then
	printf 'Предупреждение: репозиторий на 9p вне WSL; адаптация не выполняется.\n' >&2
fi

##################################################################
# 1.2. WSL-адаптация: перенос репозитория на ext4

if [ "$is_wsl" -eq 1 ] && [ "$is_9p" -eq 1 ]; then
	if [ "${SETUP_RELOCATED:-}" = "1" ]; then
		printf 'Ошибка: после переноса репозиторий всё ещё на 9p.\n' >&2
		exit 2
	fi

	target="${TURBO_STARTER_EXT4_DIR:-$HOME/projects/$(basename "$repo_root")}"
	target_real="$(realpath -m "$target" 2>/dev/null || printf '%s' "$target")"

	if [ -e "$target_real" ]; then
		printf 'Ошибка: target уже существует: %s\n' "$target_real" >&2
		exit 2
	fi

	case "$target_real/" in
		"$repo_real/"*)
			printf 'Ошибка: target находится внутри исходного репозитория: %s\n' "$target_real" >&2
			exit 2
			;;
	esac

	printf 'WSL+9p: копирую репозиторий в %s...\n' "$target_real"
	if ! mkdir -p "$(dirname "$target_real")"; then
		printf 'Ошибка: не удалось создать каталог для target.\n' >&2
		exit 2
	fi

	if ! rsync -a \
		--exclude='node_modules' \
		--exclude='.turbo' \
		--exclude='dist' \
		--exclude='storybook-static' \
		--exclude='coverage' \
		--exclude='reports' \
		--exclude='test-results' \
		--exclude='playwright-report' \
		--exclude='.vite' \
		--exclude='.cache' \
		--exclude='.stryker-tmp' \
		"$repo_real"/ "$target_real"/; then
		printf 'Ошибка: rsync не смог скопировать репозиторий.\n' >&2
		exit 2
	fi

	if [ ! -f "$target_real/package.json" ]; then
		printf 'Ошибка: в target нет package.json.\n' >&2
		exit 2
	fi

	printf 'Скопировано: %s\n' "$target_real"
	printf 'Оригинал остался: %s\n' "$repo_real"
	printf 'Setup перезапускается в новом каталоге.\n'
	printf 'После завершения открой opencode в: %s\n' "$target_real"

	cd "$target_real" || exit 2
	SETUP_RELOCATED=1 exec bash ./setup.sh
fi

if [ "$is_wsl" -eq 1 ] && [ "$is_9p" -eq 0 ]; then
	printf 'WSL: репозиторий не на 9p, адаптация не нужна.\n'
fi

##################################################################
# 1.3. Установка/доустановка npm-зависимостей
#	- npm CLI: turbo, vite, vitest, playwright CLI, stryker, knip, eslint, tsc, prettier,
#	storybook, shadcn, tailwindcss, http-server.
#	- Native-пакеты npm: @tailwindcss/oxide, @turbo/linux-64, rolldown, oxc, esbuild,
#	 lightningcss, parcel watcher.

if ! npm install --no-audit --no-fund; then
	printf 'Ошибка: не удалось установить npm-зависимости.\n' >&2
	exit 3
fi

##################################################################
# 1.4. Установка инструментов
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

direct_clis="turbo vite vitest playwright stryker knip eslint tsc prettier storybook shadcn tailwindcss http-server cn syncpack"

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


##################################################################
# R2.2. Точные семейства версий

if ! ./node_modules/.bin/syncpack lint; then
	printf 'Ошибка: syncpack нашёл несогласованные версии.\n' >&2
	exit 5
fi

##################################################################
# R2.3. Совместимость direct-пакетов: типы, optional peers, engines

if ! node turbo_scripts/setup-r2-3.mjs; then
	printf 'Ошибка: direct-пакеты несовместимы.\n' >&2
	exit 5
fi



# =============================================================================
# R3. ВАЛИДАЦИЯ ПОДКЛЮЧЕНИЯ
# =============================================================================

##################################################################
# R3.1. Общая сборка и подключение

if ! npm run base:check; then
	printf 'Ошибка: base:check не прошёл.\n' >&2
	exit 5
fi

##################################################################
# R3.2. shadcn aliases и paths

if ! node turbo_scripts/setup-r3-shadcn.mjs; then
	printf 'Ошибка: components.json содержит некорректные aliases или пути.\n' >&2
	exit 5
fi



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

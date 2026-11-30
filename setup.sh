#!/usr/bin/env bash
# =============================================================================
# turbo-starter: setup.sh
# =============================================================================

# Порядок выполнения:
# 1. Инсталляция
# R1. Целостность установки
# R2. Совместимость версий
# R3. Конфигурация
# R4. Доступность и сборка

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

if ! node -e 'const [major, minor] = process.versions.node.split(".").map(Number); process.exit(major > 24 || (major === 24 && minor >= 15) ? 0 : 1)'; then
	printf 'Ошибка: нужен Node.js >= 24.15. Текущая версия: %s\n' "$node_version" >&2
	exit 2
fi

npm_major="$(npm --version | cut -d. -f1)"
if [ "$npm_major" -ne 11 ]; then
	printf 'Ошибка: нужен npm 11.x. Текущая версия: %s\n' "$npm_version" >&2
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
#	- CLI ищется в корневом и workspace node_modules/.bin

direct_clis="turbo vite vitest playwright stryker knip eslint tsc prettier storybook shadcn tailwindcss http-server cn syncpack"

for cli in $direct_clis; do
	found=0
	for bin in node_modules/.bin apps/*/node_modules/.bin packages/*/node_modules/.bin; do
		if [ -x "$bin/$cli" ]; then
			found=1
			break
		fi
	done
	if [ "$found" -ne 1 ]; then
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
# R2.2. Совместимость версий внутри семейств пакетов

if ! ./node_modules/.bin/syncpack lint; then
	printf 'Ошибка: syncpack нашёл несогласованные версии.\n' >&2
	exit 5
fi

##################################################################
# R2.3. Совместимость версий direct-пакетов: типы, optional peers, engines

if ! node --input-type=module <<'NODE'
import fs from "node:fs";
import path from "node:path";
import semver from "semver";

const rootManifest = JSON.parse(fs.readFileSync("package.json", "utf8"));
const workspacePatterns = Array.isArray(rootManifest.workspaces)
  ? rootManifest.workspaces
  : rootManifest.workspaces?.packages || [];

const workspaceDirs = new Set(["."]);
for (const pattern of workspacePatterns) {
  for (const dir of fs.globSync(pattern)) {
    if (fs.existsSync(path.join(dir, "package.json"))) workspaceDirs.add(dir);
  }
}

const workspaceNames = new Set();
const direct = new Set();

for (const dir of workspaceDirs) {
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
  if (typeof manifest.name === "string") workspaceNames.add(manifest.name);

  const deps = {
    ...(manifest.dependencies || {}),
    ...(manifest.devDependencies || {}),
    ...(manifest.optionalDependencies || {}),
  };

  for (const name of Object.keys(deps)) direct.add(name);
}

for (const name of workspaceNames) direct.delete(name);

const installed = new Map();
for (const name of direct) {
  const file = path.join("node_modules", name, "package.json");
  if (fs.existsSync(file)) {
    installed.set(name, JSON.parse(fs.readFileSync(file, "utf8")));
  }
}

const typesErrors = [];
const optionalPeerErrors = [];
const engineErrors = [];

function runtimeNameForTypes(name) {
  if (!name.startsWith("@types/")) return null;
  const rest = name.slice("@types/".length);
  return rest.includes("__") ? `@${rest.replace("__", "/")}` : rest;
}

for (const [name, manifest] of installed) {
  const target = runtimeNameForTypes(name);
  if (!target || !installed.has(target)) continue;

  const typesMajor = semver.major(manifest.version);
  const runtimeMajor = semver.major(installed.get(target).version);
  if (typesMajor !== runtimeMajor) {
    typesErrors.push(`${name}@${manifest.version} vs ${target}@${installed.get(target).version}`);
  }
}

for (const [name, manifest] of installed) {
  const peers = manifest.peerDependencies || {};
  const meta = manifest.peerDependenciesMeta || {};

  for (const [peer, range] of Object.entries(peers)) {
    if (!meta[peer]?.optional || !installed.has(peer)) continue;
    const version = installed.get(peer).version;
    if (!semver.satisfies(version, range)) {
      optionalPeerErrors.push(`${name} requires ${peer}@${range}, found ${version}`);
    }
  }
}

for (const [name, manifest] of installed) {
  const range = manifest.engines?.node;
  if (range && !semver.satisfies(process.versions.node, range)) {
    engineErrors.push(`${name}@${manifest.version} requires node ${range}, found ${process.versions.node}`);
  }
}

const failures = [
  ["types", typesErrors],
  ["optional peers", optionalPeerErrors],
  ["engines", engineErrors],
].filter(([, items]) => items.length > 0);

if (failures.length > 0) {
  for (const [label, items] of failures) {
    console.error(`Ошибка direct-пакетов: ${label} (${items.length})`);
    for (const item of items) console.error(`  ${item}`);
  }
  process.exit(1);
}
NODE
then
	printf 'Ошибка: direct-пакеты несовместимы.\n' >&2
	exit 5
fi



# =============================================================================
# R3. ВАЛИДАЦИЯ КОНФИГУРАЦИИ
# =============================================================================

##################################################################
# R3.1. Кросс-файловые связи
#   - дубли имён workspace-пакетов
#   - turbo.dependsOn -> задачи, пакеты и package scripts
#   - components.tailwind.css -> существующий файл
#   - literal-пути tsconfig.include -> существующие пути
#   - JSON.parse как предусловие, без валидации формата

if ! node --input-type=module <<'NODE'
import fs from "node:fs";
import path from "node:path";

const errors = [];

function fail(section, message) {
  console.error(`Ошибка R3.1: [${section}] ${message}`);
  process.exit(1);
}

function addError(section, message) {
  errors.push([section, message]);
}

function readJson(file, section) {
  let source;
  try {
    source = fs.readFileSync(file, "utf8");
  } catch (error) {
    fail(section, `${file}: ${error.message}`);
  }

  try {
    return JSON.parse(source);
  } catch (error) {
    fail(section, `${file}: ${error.message}`);
  }
}

function hasGlob(value) {
  return ["*", "?", "[", "]", "{", "}", "!"].some((token) => value.includes(token));
}

function report() {
  if (errors.length === 0) return;

  console.error(`Ошибка R3.1: найдено проблем: ${errors.length}`);
  for (const [section, message] of errors) {
    console.error(`  [${section}] ${message}`);
  }
  process.exit(1);
}

const rootManifest = readJson("package.json", "package.json");
if (!Array.isArray(rootManifest.workspaces)) {
  fail("package.json", "workspaces должен быть массивом");
}

const workspaceDirs = new Set();
const workspaceManifests = new Map();

for (const pattern of rootManifest.workspaces) {
  if (typeof pattern !== "string" || pattern.length === 0) {
    fail("package.json", "workspaces содержит некорректный шаблон");
  }

  let dirs;
  try {
    dirs = fs.globSync(pattern);
  } catch (error) {
    fail("package.json", `workspaces: ${pattern}: ${error.message}`);
  }

  for (const dir of dirs) {
    const file = path.join(dir, "package.json");
    if (!fs.existsSync(file)) continue;

    workspaceDirs.add(dir);
    const manifest = readJson(file, "package.json");

    if (typeof manifest.name !== "string" || manifest.name.length === 0) {
      fail("package.json", `${file}: name должен быть непустой строкой`);
    }

    if (workspaceManifests.has(manifest.name)) {
      addError("package.json", `${file}: повторяется имя пакета ${manifest.name}`);
    } else {
      workspaceManifests.set(manifest.name, manifest);
    }
  }
}

const turbo = readJson("turbo.json", "turbo.json");
if (!turbo.tasks || typeof turbo.tasks !== "object" || Array.isArray(turbo.tasks)) {
  fail("turbo.json", "tasks должен быть объектом");
}

for (const [taskName, task] of Object.entries(turbo.tasks)) {
  if (!task || typeof task !== "object" || Array.isArray(task)) {
    addError("turbo.json", `${taskName}: задача должна быть объектом`);
    continue;
  }

  if (task.dependsOn === undefined) continue;
  if (!Array.isArray(task.dependsOn)) {
    addError("turbo.json", `${taskName}: dependsOn должен быть массивом`);
    continue;
  }

  for (const dependency of task.dependsOn) {
    if (typeof dependency !== "string" || dependency.length === 0) {
      addError("turbo.json", `${taskName}: dependsOn содержит некорректное значение`);
      continue;
    }

    if (dependency.startsWith("^")) {
      const target = dependency.slice(1);
      if (target.length === 0 || !Object.hasOwn(turbo.tasks, target)) {
        addError("turbo.json", `${taskName}: нет задачи для ${dependency}`);
      }
      continue;
    }

    if (dependency.includes("#")) {
      const separator = dependency.indexOf("#");
      const packageName = dependency.slice(0, separator);
      const scriptName = dependency.slice(separator + 1);
      const manifest = workspaceManifests.get(packageName);

      if (!manifest) {
        addError("turbo.json", `${taskName}: нет пакета ${packageName} для ${dependency}`);
      } else if (!manifest.scripts || typeof manifest.scripts !== "object" || !Object.hasOwn(manifest.scripts, scriptName)) {
        addError("turbo.json", `${taskName}: нет скрипта ${scriptName} в ${packageName}`);
      }
      continue;
    }

    if (!Object.hasOwn(turbo.tasks, dependency)) {
      addError("turbo.json", `${taskName}: нет задачи ${dependency}`);
    }
  }
}

const components = readJson("packages/ui/components.json", "components.json");
if (!components.tailwind || typeof components.tailwind.css !== "string" || components.tailwind.css.length === 0) {
  fail("components.json", "tailwind.css должен быть непустой строкой");
}

const tailwindCss = path.resolve("packages/ui", components.tailwind.css);
if (!fs.existsSync(tailwindCss)) {
  addError("components.json", `tailwind.css не найден: ${components.tailwind.css}`);
}

for (const dir of workspaceDirs) {
  const file = path.join(dir, "tsconfig.json");
  if (!fs.existsSync(file)) continue;

  const config = readJson(file, "tsconfig");
  if (config.include === undefined) continue;
  if (!Array.isArray(config.include)) {
    addError("tsconfig", `${file}: include должен быть массивом`);
    continue;
  }

  for (const entry of config.include) {
    if (typeof entry !== "string" || entry.length === 0) {
      addError("tsconfig", `${file}: include содержит некорректное значение`);
      continue;
    }
    if (hasGlob(entry)) continue;
    if (!fs.existsSync(path.resolve(dir, entry))) {
      addError("tsconfig", `${file}: include не найден: ${entry}`);
    }
  }
}

report();
NODE
then
	printf 'Ошибка: кросс-файловые связи невалидны.\n' >&2
	exit 5
fi

##################################################################
# R3.2. Загрузка конфигов инструментов, которые не проверяет R4
#   - Vitest: run с --passWithNoTests
#   - Playwright web: test --list --pass-with-no-tests
#   - Stryker: dry-run
#   - ESLint: --print-config
#   - Vite, Storybook, Tailwind и TS проверяет R4
#   - Playwright Storybook проверяется после R4.3, когда есть storybook-static

if ! (cd apps/web && ../../node_modules/.bin/vitest run --passWithNoTests); then
	printf 'Ошибка: Vitest не прошёл smoke-запуск.\n' >&2
	exit 5
fi

if ! (cd apps/web && ../../node_modules/.bin/playwright test --list --pass-with-no-tests); then
	printf 'Ошибка: Playwright не загрузил конфиг в apps/web.\n' >&2
	exit 5
fi

if ! (cd apps/web && ../../node_modules/.bin/stryker run --dryRunOnly --allowEmpty); then
	printf 'Ошибка: Stryker не прошёл dry-run.\n' >&2
	exit 5
fi

if ! ./node_modules/.bin/eslint --print-config turbo_scripts/figma-pull.mjs >/dev/null; then
	printf 'Ошибка: ESLint не загрузил корневой конфиг.\n' >&2
	exit 5
fi

if ! (cd apps/web && ../../node_modules/.bin/eslint --print-config src/main.tsx >/dev/null); then
	printf 'Ошибка: ESLint не загрузил конфиг в apps/web.\n' >&2
	exit 5
fi

if ! (cd apps/storybook && ../../node_modules/.bin/eslint --print-config .storybook/main.ts >/dev/null); then
	printf 'Ошибка: ESLint не загрузил конфиг в apps/storybook.\n' >&2
	exit 5
fi

if ! (cd packages/ui && ../../node_modules/.bin/eslint --print-config src/index.ts >/dev/null); then
	printf 'Ошибка: ESLint не загрузил конфиг в packages/ui.\n' >&2
	exit 5
fi

if ! (cd packages/tokens && ../../node_modules/.bin/eslint --print-config src/index.ts >/dev/null); then
	printf 'Ошибка: ESLint не загрузил конфиг в packages/tokens.\n' >&2
	exit 5
fi

# =============================================================================
# R4. ВАЛИДАЦИЯ ДОСТУПНОСТИ И СБОРКИ
# =============================================================================

##################################################################
# R4.1. TypeScript и типы
#   - tsc по всем workspace

if ! npm run typecheck --workspaces --if-present; then
	printf 'Ошибка: typecheck не прошёл.\n' >&2
	exit 5
fi

##################################################################
# R4.2. Vite/React/Tailwind
#   - vite build приложения

if ! npm run app:build --workspace @repo/web; then
	printf 'Ошибка: Vite-сборка приложения не прошла.\n' >&2
	exit 5
fi

##################################################################
# R4.3. Storybook
#   - storybook build
#   - Playwright config check после сборки
#   - отсутствие stories допустимо

if ! npm run storybook:build --workspace @repo/storybook; then
	printf 'Ошибка: сборка Storybook не прошла.\n' >&2
	exit 5
fi

if ! (cd apps/storybook && ../../node_modules/.bin/playwright test --list --pass-with-no-tests); then
	printf 'Ошибка: Playwright не загрузил конфиг в apps/storybook.\n' >&2
	exit 5
fi

exit 0

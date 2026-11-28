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

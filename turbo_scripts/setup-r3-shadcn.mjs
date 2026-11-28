import fs from "node:fs";
import path from "node:path";

const uiDir = "packages/ui";
const configFile = path.join(uiDir, "components.json");
const errors = [];

let config;
try {
  config = JSON.parse(fs.readFileSync(configFile, "utf8"));
} catch {
  console.error(`Ошибка: не удалось прочитать ${configFile}.`);
  process.exit(1);
}

const aliases = config.aliases || {};
for (const key of ["components", "utils", "ui", "lib", "hooks"]) {
  if (typeof aliases[key] !== "string" || aliases[key].length === 0) {
    errors.push(`aliases.${key} отсутствует`);
  }
}

const css = config.tailwind?.css;
if (typeof css !== "string" || css.length === 0) {
  errors.push("tailwind.css отсутствует");
} else if (!fs.existsSync(path.join(uiDir, css))) {
  errors.push(`tailwind.css не найден: ${css}`);
}

if (typeof config.iconLibrary !== "string" || config.iconLibrary.length === 0) {
  errors.push("iconLibrary отсутствует");
}

if (errors.length > 0) {
  for (const error of errors) console.error(`Ошибка components.json: ${error}`);
  process.exit(1);
}

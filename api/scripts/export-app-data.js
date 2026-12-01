// Writes the shared catalogue bundled by the Android and web apps:
//
//   pnpm export:app
//
//   www/src/data/catalogue.json  what lists, search and scanning need
//   www/src/data/details.json    the long-form page for each additive
//
// Run it after editing data/, catalogue rules or preference options, then rebuild.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadCatalogue } from "../src/catalogue.js";
import { preferenceOptions } from "../src/config.js";

const assets = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "www", "src", "data");
const catalogue = loadCatalogue();

const details = {};
for (const { code } of catalogue.additives) {
  const { regulatory, sections, sources, footnote } = catalogue.detail(code);
  details[code] = { code, regulatory, sections, sources, footnote };
}

mkdirSync(assets, { recursive: true });
const write = (name, value) => {
  const text = JSON.stringify(value);
  writeFileSync(join(assets, name), text);
  return `${name} ${(text.length / 1024).toFixed(0)} KB`;
};

console.log(
  `Wrote ${catalogue.additives.length} additives (version ${catalogue.meta.version}): ` +
    [write("catalogue.json", { meta: catalogue.meta, options: preferenceOptions, additives: catalogue.additives }), write("details.json", details)].join(", "),
);

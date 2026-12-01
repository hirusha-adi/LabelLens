import react from "@vitejs/plugin-react";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative, sep } from "node:path";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";

const require = createRequire(import.meta.url);

/**
 * Copies the text-recognition engine into public/ocr so the site serves it itself.
 * Left to its defaults, tesseract.js would download these from a public CDN in the
 * visitor's browser, which is a request to a third party the site promises not to make.
 */
const ocrAssets = (): Plugin => ({
  name: "labellens-ocr-assets",
  buildStart() {
    const tesseract = dirname(require.resolve("tesseract.js/package.json"));
    // The core version tesseract.js itself depends on, not whichever is hoisted.
    const core = dirname(createRequire(join(tesseract, "package.json")).resolve("tesseract.js-core/package.json"));
    const language = dirname(require.resolve("@tesseract.js-data/eng/package.json"));
    const out = join(import.meta.dirname, "public", "ocr");
    mkdirSync(out, { recursive: true });
    const files: Array<[string, string]> = [
      [join(tesseract, "dist", "worker.min.js"), "worker.min.js"],
      // One build per CPU capability; the worker picks the best the browser supports.
      [join(core, "tesseract-core-lstm.wasm.js"), "tesseract-core-lstm.wasm.js"],
      [join(core, "tesseract-core-simd-lstm.wasm.js"), "tesseract-core-simd-lstm.wasm.js"],
      [join(core, "tesseract-core-relaxedsimd-lstm.wasm.js"), "tesseract-core-relaxedsimd-lstm.wasm.js"],
      [join(language, "4.0.0_best_int", "eng.traineddata.gz"), "eng.traineddata.gz"],
    ];
    for (const [from, name] of files) {
      if (!existsSync(from)) this.error(`Missing OCR file ${from}. Run pnpm install.`);
      copyFileSync(from, join(out, name));
    }
  },
});

/** Snapshot the finished site, including lazy chunks, public fonts and every OCR engine. */
const offlineSite = (): Plugin => ({
  name: "labellens-offline-site",
  apply: "build",
  writeBundle({ dir }) {
    if (!dir) this.error("An output directory is required for the offline site.");
    const template = readFileSync(join(import.meta.dirname, "scripts/offline-worker.js"), "utf8");
    const files = readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => "/" + relative(dir, join(entry.parentPath, entry.name)).split(sep).join("/"))
      .filter((url) => url !== "/sw.js")
      .sort();
    const manifest = files.map((url) => {
      const digest = createHash("sha256").update(readFileSync(join(dir, url))).digest("base64");
      return { url, integrity: `sha256-${digest}` };
    });
    const assets = JSON.stringify(manifest);
    const revision = createHash("sha256").update(assets).update(template).digest("hex");
    const constants = `const REVISION = "${revision}";\nconst ASSETS = ${assets};\n`;
    writeFileSync(join(dir, "sw.js"), constants + template);
  },
});

export default defineConfig({
  plugins: [react(), ocrAssets(), offlineSite()],
  server: { port: 5173 },
  build: { target: "es2022", sourcemap: false },
  test: { environment: "node", include: ["src/**/*.test.ts"] },
});

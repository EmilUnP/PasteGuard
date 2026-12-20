import { build } from "vite";
import { cpSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(".");
const dist = resolve(root, "dist");

async function buildUi() {
  await build({
    configFile: resolve(root, "vite.config.ts"),
  });
}

/**
 * @param {string} entry
 * @param {string} fileName
 * @param {"iife"} format
 * @param {string} globalName
 */
async function buildScript(entry, fileName, format, globalName) {
  await build({
    configFile: false,
    publicDir: false,
    plugins: [],
    build: {
      outDir: dist,
      emptyOutDir: false,
      sourcemap: false,
      minify: "esbuild",
      lib: {
        entry: resolve(root, entry),
        name: globalName,
        formats: [format],
        fileName: () => fileName,
      },
      rollupOptions: {
        output: {
          inlineDynamicImports: true,
          entryFileNames: fileName,
        },
      },
    },
  });
}

mkdirSync(dist, { recursive: true });
await buildUi();
await buildScript("src/content/index.ts", "content.js", "iife", "PasteGuardContent");
await buildScript("src/background/index.ts", "background.js", "iife", "PasteGuardBackground");
cpSync(resolve(root, "public/manifest.json"), resolve(dist, "manifest.json"));
cpSync(resolve(root, "public/icons"), resolve(dist, "icons"), { recursive: true });

console.log("PasteGuard build complete: dist/");

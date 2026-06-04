import { defineConfig } from "tsup";

export default defineConfig([
  // Core: fetcher + types (no React, no CSS)
  {
    entry:  { index: "src/index.ts" },
    format: ["cjs", "esm"],
    dts:    true,
    clean:  true,
    sourcemap: true,
    external:  ["react"],
    outDir:    "dist",
    outExtension: ({ format }) => ({ js: format === "esm" ? ".mjs" : ".cjs" }),
  },
  // React: component + CSS (CSS injected into JS bundle automatically)
  {
    entry:  { index: "src/react/index.ts" },
    format: ["cjs", "esm"],
    dts:    true,
    sourcemap:    true,
    injectStyle:  true,
    external:     ["react"],
    outDir:       "dist/react",
    outExtension: ({ format }) => ({ js: format === "esm" ? ".mjs" : ".cjs" }),
    esbuildOptions(opts) {
      opts.jsx = "automatic";
    },
  },
]);

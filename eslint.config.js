import js from "@eslint/js";
import tseslint from "typescript-eslint";

const nodeGlobals = {
  Buffer: "readonly",
  console: "readonly",
  process: "readonly",
  clearTimeout: "readonly",
  setTimeout: "readonly",
};

const browserGlobals = {
  document: "readonly",
  navigator: "readonly",
  window: "readonly",
};

export default tseslint.config(
  { ignores: ["dist/**", "node_modules/**"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["scripts/**/*.{js,mjs}", "eslint.config.js", "vite.config.ts", "vitest.config.ts"],
    languageOptions: { globals: nodeGlobals },
  },
  {
    files: ["demo/**/*.js"],
    languageOptions: { globals: browserGlobals },
  },
  {
    files: ["**/*.{ts,js,mjs}"],
    rules: {
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
);

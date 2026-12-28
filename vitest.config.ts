import { defineConfig } from "vitest/config";
import { preactAliases } from "./scripts/preact-alias.mjs";

export default defineConfig({
  resolve: {
    alias: preactAliases,
  },
  test: {
    environment: "jsdom",
    globals: true,
    include: ["tests/unit/**/*.test.ts", "tests/integration/**/*.test.tsx"],
    restoreMocks: true,
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: ["src/**/*.ts", "src/**/*.tsx"],
      exclude: ["src/page-hook.js"],
    },
  },
});

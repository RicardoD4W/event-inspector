/**
 * Alias map that routes every React import to `preact/compat`.
 *
 * The extension renders React code but ships Preact: React 19 + ReactDOM
 * account for roughly 215 KiB of the 229.7 KiB content script, and Preact
 * brings the same bundle down to about 61 KiB.
 *
 * The build (scripts/build.mjs) and the test runner (vitest.config.ts) share
 * this single map, so the bundle and the tests always run on the same runtime.
 */

export const preactAliases = [
  { find: /^react$/, replacement: "preact/compat" },
  { find: /^react-dom$/, replacement: "preact/compat" },
  { find: /^react-dom\/client$/, replacement: "preact/compat/client" },
  { find: /^react-dom\/test-utils$/, replacement: "preact/test-utils" },
  { find: /^react\/jsx-runtime$/, replacement: "preact/jsx-runtime" },
  { find: /^react\/jsx-dev-runtime$/, replacement: "preact/jsx-dev-runtime" },
];

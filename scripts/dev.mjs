/**
 * Development loop for Event Inspector.
 *
 * 1. Builds the extension into dist/
 * 2. Serves the project locally (demo scenario, events lab, bundle harness)
 * 3. Rebuilds automatically when src/, manifest.json or public/ change
 *
 * Usage: pnpm dev
 */

import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { startServer } from "./verify/serve.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const WATCHED = ["src", "public", "manifest.json"];

function build(label) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join(ROOT, "scripts", "build.mjs")], {
      cwd: ROOT,
      stdio: "inherit",
    });
    child.on("close", (code) => {
      if (code === 0) console.log(`[dev] build ok${label ? ` (${label})` : ""}`);
      else console.error(`[dev] build failed with code ${code}`);
      resolve(code === 0);
    });
  });
}

let pending = null;
let building = false;

function scheduleBuild(file) {
  if (pending) clearTimeout(pending);
  pending = setTimeout(async () => {
    if (building) {
      scheduleBuild(file);
      return;
    }
    building = true;
    await build(file);
    building = false;
  }, 250);
}

async function main() {
  await build("initial");
  startServer({ port: Number(process.env.PORT || 8177) });

  for (const target of WATCHED) {
    const absolute = path.join(ROOT, target);
    if (!fs.existsSync(absolute)) continue;
    fs.watch(absolute, { recursive: fs.statSync(absolute).isDirectory() }, (_event, file) => {
      if (file && file.includes("node_modules")) return;
      scheduleBuild(path.join(target, file ? file.toString() : ""));
    });
  }

  console.log("[dev] watching src/, public/ and manifest.json — Ctrl+C to stop");
}

main();

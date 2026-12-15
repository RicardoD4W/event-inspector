import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

const CONTENT_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
};

export function startServer({ port = 8177, root = ROOT } = {}) {
  const server = http.createServer((req, res) => {
    const requested = decodeURIComponent((req.url || "/").split("?")[0]);
    const relative = requested === "/" ? "/demo/inspector-scenario.html" : requested;
    const target = path.join(root, path.normalize(relative));

    if (!target.startsWith(root) || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
      res.writeHead(404, { "Content-Type": "text/plain" }).end("not found");
      return;
    }

    res.writeHead(200, {
      "Content-Type": CONTENT_TYPES[path.extname(target)] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    fs.createReadStream(target).pipe(res);
  });

  server.listen(port, "127.0.0.1", () => {
    console.log(`Event Inspector local server: http://127.0.0.1:${port}/`);
    console.log(`  scenario:      http://127.0.0.1:${port}/demo/inspector-scenario.html`);
    console.log(`  events lab:    http://127.0.0.1:${port}/demo/events-lab.html`);
    console.log(`  bundle check:  http://127.0.0.1:${port}/scripts/verify/harness.html`);
  });

  return server;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  startServer({ port: Number(process.env.PORT || 8177) });
}

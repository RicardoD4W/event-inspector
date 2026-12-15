import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = Number(process.env.PORT || 8177);

const CONTENT_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
};

http
  .createServer((req, res) => {
    const requested = decodeURIComponent((req.url || "/").split("?")[0]);
    const relative = requested === "/" ? "/scripts/verify/harness.html" : requested;
    const target = path.join(ROOT, path.normalize(relative));

    if (!target.startsWith(ROOT) || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
      res.writeHead(404, { "Content-Type": "text/plain" }).end("not found");
      return;
    }

    res.writeHead(200, {
      "Content-Type": CONTENT_TYPES[path.extname(target)] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    fs.createReadStream(target).pipe(res);
  })
  .listen(PORT, "127.0.0.1", () => {
    console.log(`Event Inspector local server: http://127.0.0.1:${PORT}/`);
    console.log(`  demo lab:   http://127.0.0.1:${PORT}/demo/events-lab.html`);
    console.log(`  bundle check: http://127.0.0.1:${PORT}/scripts/verify/harness.html`);
  });

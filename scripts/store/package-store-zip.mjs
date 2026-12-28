/**
 * Store package - Chrome Web Store
 *
 * Builds the ZIP that the Chrome Web Store expects: the manifest.json at the
 * root of the archive, the compiled bundles and the extension icons. No
 * dependency is added; the archive is written with a minimal ZIP writer so
 * the build stays reproducible byte for byte.
 */

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const DIST = path.join(ROOT, "dist");
const OUT_DIR = path.join(ROOT, "store", "package");

const FILES = [
  "manifest.json",
  "background.js",
  "bootstrap.js",
  "content-script.js",
  "page-hook.js",
  "icons/icon16.webp",
  "icons/icon32.webp",
  "icons/icon48.webp",
  "icons/icon128.webp",
];

const DOS_TIME = 0;
const DOS_DATE = (2020 - 1980) << 9 | (1 << 5) | 1;

let crcTable = null;

function crc32(buffer) {
  if (!crcTable) {
    crcTable = new Int32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[i] = c;
    }
  }

  let crc = -1;
  for (let i = 0; i < buffer.length; i++) {
    crc = (crc >>> 8) ^ crcTable[(crc ^ buffer[i]) & 0xff];
  }

  return (crc ^ -1) >>> 0;
}

function writeZip(entries) {
  const chunks = [];
  const central = [];
  let offset = 0;

  for (const entry of entries) {
    const name = Buffer.from(entry.name, "utf8");
    const compressed = zlib.deflateRawSync(entry.data, { level: 9 });
    const crc = crc32(entry.data);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6);
    local.writeUInt16LE(8, 8);
    local.writeUInt16LE(DOS_TIME, 10);
    local.writeUInt16LE(DOS_DATE, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(compressed.length, 18);
    local.writeUInt32LE(entry.data.length, 22);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(0, 28);

    chunks.push(local, name, compressed);

    const header = Buffer.alloc(46);
    header.writeUInt32LE(0x02014b50, 0);
    header.writeUInt16LE(20, 4);
    header.writeUInt16LE(20, 6);
    header.writeUInt16LE(0, 8);
    header.writeUInt16LE(8, 10);
    header.writeUInt16LE(DOS_TIME, 12);
    header.writeUInt16LE(DOS_DATE, 14);
    header.writeUInt32LE(crc, 16);
    header.writeUInt32LE(compressed.length, 20);
    header.writeUInt32LE(entry.data.length, 24);
    header.writeUInt16LE(name.length, 28);
    header.writeUInt32LE(offset, 42);

    central.push(header, name);
    offset += local.length + name.length + compressed.length;
  }

  const centralBuffer = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralBuffer.length, 12);
  end.writeUInt32LE(offset, 16);

  return Buffer.concat([...chunks, centralBuffer, end]);
}

const manifestPath = path.join(DIST, "manifest.json");

if (!fs.existsSync(manifestPath)) {
  console.error("dist/manifest.json not found. Run `pnpm build` first.");
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const missing = FILES.filter((file) => !fs.existsSync(path.join(DIST, file)));

if (missing.length > 0) {
  console.error(`missing files in dist/: ${missing.join(", ")}`);
  process.exit(1);
}

const entries = FILES.map((name) => ({
  name,
  data: fs.readFileSync(path.join(DIST, name)),
}));

fs.mkdirSync(OUT_DIR, { recursive: true });

const zipName = `event-inspector-${manifest.version}.zip`;
const zipPath = path.join(OUT_DIR, zipName);

fs.writeFileSync(zipPath, writeZip(entries));

console.log(`packaged ${path.relative(ROOT, zipPath)}`);
console.log(`  version: ${manifest.version}`);
console.log(`  files:   ${entries.length}`);
console.log(`  size:    ${(fs.statSync(zipPath).size / 1024).toFixed(1)} kB`);

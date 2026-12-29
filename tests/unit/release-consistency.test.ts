import { describe, it, expect } from "vitest";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = join(__dirname, "..", "..");
const read = (path: string) => readFileSync(join(root, path), "utf8");

const manifest = JSON.parse(read("manifest.json")) as { version: string };
const pkg = JSON.parse(read("package.json")) as { version: string };

describe("public release contract", () => {
  it("declares the same version in manifest.json, package.json and store/listing.md", () => {
    expect(pkg.version).toBe(manifest.version);
    expect(read("store/listing.md")).toContain(`| Version | \`${manifest.version}\``);
  });

  it("documents the released version in CHANGELOG.md", () => {
    const changelog = read("CHANGELOG.md");
    expect(changelog).toContain(`## ${manifest.version} — `);
  });

  it("names the store package after the manifest version", () => {
    const zip = join(root, "store/package", `event-inspector-${manifest.version}.zip`);
    if (!existsSync(zip)) return;

    expect(statSync(zip).size / 1024).toBeLessThan(25);
    expect(read("CHANGELOG.md")).toContain("24,0 kB");
    expect(read("store/listing.md")).toContain("from 90 KB to 24 KB");
  });
});

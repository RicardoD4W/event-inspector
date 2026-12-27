/**
 * Privacy policy page - build script
 *
 * Renders store/privacy-policy.md as a standalone HTML page so it can be
 * published (GitHub Pages) and linked from the Chrome Web Store listing.
 * The Markdown file stays the single source of the policy text.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const SOURCE = path.join(ROOT, "store", "privacy-policy.md");

const outIndex = process.argv.indexOf("--out");
const OUT_DIR = path.resolve(
  ROOT,
  outIndex === -1 ? "site" : process.argv[outIndex + 1],
);

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function inline(text) {
  return escapeHtml(text)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/&lt;(https?:\/\/[^\s&]+)&gt;/g, '<a href="$1">$1</a>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
}

function markdownToHtml(markdown) {
  const lines = markdown.split(/\r?\n/);
  const html = [];
  let inList = false;

  const closeList = () => {
    if (inList) {
      html.push("</ul>");
      inList = false;
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed === "") {
      closeList();
      continue;
    }

    const heading = trimmed.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      closeList();
      const level = heading[1].length;
      const id = heading[2]
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      html.push(`<h${level} id="${id}">${inline(heading[2])}</h${level}>`);
      continue;
    }

    const bullet = trimmed.match(/^[-*]\s+(.*)$/);
    if (bullet) {
      if (!inList) {
        html.push("<ul>");
        inList = true;
      }
      html.push(`<li>${inline(bullet[1])}</li>`);
      continue;
    }

    closeList();
    html.push(`<p>${inline(trimmed)}</p>`);
  }

  closeList();

  return html.join("\n");
}

const PAGE_STYLE = `
  :root { color-scheme: light; }
  body {
    margin: 0;
    padding: 48px 24px;
    background: #f6f7f9;
    color: #1f2937;
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
    line-height: 1.65;
  }
  main {
    max-width: 46rem;
    margin: 0 auto;
    background: #ffffff;
    border: 1px solid #e3e8ef;
    border-radius: 12px;
    padding: 40px;
  }
  h1 { font-size: 26px; margin: 0 0 8px; color: #111827; }
  h2 { font-size: 17px; margin: 28px 0 8px; color: #111827; }
  p, li { font-size: 15px; }
  code {
    background: #eef1f5;
    border-radius: 4px;
    padding: 1px 5px;
    font-size: 13px;
  }
  a { color: #1d4ed8; }
  ul { padding-left: 20px; }
  footer {
    max-width: 46rem;
    margin: 16px auto 0;
    font-size: 13px;
    color: #4b5563;
  }
`;

function page(title, body) {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="Privacy policy for the Event Inspector Chrome extension." />
    <style>${PAGE_STYLE}</style>
  </head>
  <body>
    <main>
${body}
    </main>
    <footer>Event Inspector · <a href="https://github.com/RicardoD4W/event-inspector">source repository</a></footer>
  </body>
</html>
`;
}

const markdown = fs.readFileSync(SOURCE, "utf8");
const body = markdownToHtml(markdown);
const title = markdown.match(/^#\s+(.*)$/m)?.[1] ?? "Privacy Policy";

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, "privacy-policy.html"), page(title, body));
fs.writeFileSync(
  path.join(OUT_DIR, "index.html"),
  page("Event Inspector — Privacy Policy", body),
);

console.log(
  `privacy policy page written to ${path.relative(ROOT, OUT_DIR)}/privacy-policy.html`,
);

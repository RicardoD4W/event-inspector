/**
 * Generates the PNG icons of the extension from icons/icon.svg.
 *
 * Chrome only accepts raster icons, so the vector master is rendered in
 * Chromium (Playwright) at the sizes the manifest declares. The `detail` group
 * of the SVG is dropped below 48 px, where it would not be legible.
 */

import { chromium } from '@playwright/test'
import { readFileSync, writeFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')
const ICONS = resolve(ROOT, 'icons')

const SIZES = [16, 32, 48, 128]
const DETAIL_MIN_SIZE = 48

function renderMarkup(svg, size) {
  let markup = svg

  if (size < DETAIL_MIN_SIZE) {
    markup = markup
      .replace(/<g id="orbit">[\s\S]*?<\/g>/, '')
      .replace(/<g id="detail">[\s\S]*?<\/g>/, '')
      .replace('id="mark"', 'id="mark" transform="translate(64 62) scale(1.28) translate(-64 -62)"')
  }

  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      html, body { margin: 0; padding: 0; background: transparent; }
      svg { display: block; width: ${size}px; height: ${size}px; }
    </style>
  </head>
  <body>${markup}</body>
</html>`
}

async function main() {
  const svg = readFileSync(resolve(ICONS, 'icon.svg'), 'utf8')
  const browser = await chromium.launch()

  try {
    for (const size of SIZES) {
      const page = await browser.newPage({
        viewport: { width: size, height: size },
        deviceScaleFactor: 1,
      })

      await page.setContent(renderMarkup(svg, size))
      const png = await page.screenshot({ omitBackground: true })
      writeFileSync(resolve(ICONS, `icon${size}.png`), png)

      await page.close()
      console.log(`✓ icon${size}.png`)
    }
  } finally {
    await browser.close()
  }
}

main().catch((error) => {
  console.error('✗ icon generation failed:', error)
  process.exit(1)
})

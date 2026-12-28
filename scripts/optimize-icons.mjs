#!/usr/bin/env node
/**
 * Re-encodes a PNG as a palette PNG (color type 3) to shrink the extension icons.
 *
 * Chromium screenshots are 8-bit RGBA (color type 6): every antialiased pixel
 * gets its own colour, so the file barely compresses and the store ZIP keeps it
 * as is. A palette PNG stores at most 256 colours plus a per entry alpha
 * (tRNS), which is plenty for these icons and about four times smaller.
 *
 * Everything is done with plain Node: `node:zlib` for inflate/deflate and a
 * small PNG reader/writer of our own. No new dependency and no external binary.
 *
 * The result is verified by decoding the PNG we just wrote and comparing it
 * pixel by pixel with the original. The file is only replaced when the new
 * bytes are smaller than the original and the error stays below the limit.
 */

import { readFileSync, writeFileSync } from 'fs'
import { deflateSync, inflateSync } from 'node:zlib'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ICONS_DIR = resolve(ROOT, 'icons')

export const ICON_FILES = ['icon16.png', 'icon32.png', 'icon48.png', 'icon128.png']

/** Maximum number of palette entries of a PNG (PLTE chunk limit). */
const MAX_PALETTE_ENTRIES = 256
/** Maximum accepted per channel error between the original and the re-encoded PNG. */
const MAX_CHANNEL_ERROR = 12
/** Palette sizes tried, from the biggest to the smallest. */
const DEFAULT_PALETTE_SIZES = [256, 224, 192, 160, 128, 112, 96, 80, 64, 48, 32]

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

/* -------------------------------------------------------------------------- */
/* PNG reading                                                                */
/* -------------------------------------------------------------------------- */

const CRC_TABLE = (() => {
  const table = new Int32Array(256)
  for (let n = 0; n < 256; n += 1) {
    let c = n
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c
  }
  return table
})()

function crc32(buffer) {
  let crc = -1
  for (let i = 0; i < buffer.length; i += 1) {
    crc = CRC_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8)
  }
  return (crc ^ -1) >>> 0
}

function paeth(a, b, c) {
  const p = a + b - c
  const pa = Math.abs(p - a)
  const pb = Math.abs(p - b)
  const pc = Math.abs(p - c)
  if (pa <= pb && pa <= pc) return a
  return pb <= pc ? b : c
}

/**
 * Reverses the PNG scanline filters.
 * @param {Buffer} raw inflated image data
 * @param {number} width
 * @param {number} height
 * @param {number} bytesPerPixel
 */
function unfilter(raw, width, height, bytesPerPixel) {
  const stride = width * bytesPerPixel
  const out = Buffer.alloc(height * stride)
  let offset = 0

  for (let y = 0; y < height; y += 1) {
    const filterType = raw[offset]
    offset += 1
    const line = raw.subarray(offset, offset + stride)
    offset += stride

    const current = out.subarray(y * stride, (y + 1) * stride)
    const previous = y > 0 ? out.subarray((y - 1) * stride, y * stride) : null

    for (let x = 0; x < stride; x += 1) {
      const left = x >= bytesPerPixel ? current[x - bytesPerPixel] : 0
      const up = previous ? previous[x] : 0
      const upLeft = previous && x >= bytesPerPixel ? previous[x - bytesPerPixel] : 0
      const value = line[x]

      let restored
      switch (filterType) {
        case 0: restored = value; break
        case 1: restored = value + left; break
        case 2: restored = value + up; break
        case 3: restored = value + ((left + up) >> 1); break
        case 4: restored = value + paeth(left, up, upLeft); break
        default: throw new Error(`unsupported PNG filter type ${filterType}`)
      }
      current[x] = restored & 0xff
    }
  }

  return out
}

/**
 * Decodes a PNG into 8-bit RGBA pixels.
 * Supports the colour types this project produces: 6 (RGBA), 3 (palette), 2 (RGB) and 0 (grey).
 */
export function decodePng(buffer) {
  if (!buffer.subarray(0, 8).equals(PNG_SIGNATURE)) throw new Error('not a PNG file')

  const chunks = []
  let offset = 8
  while (offset + 8 <= buffer.length) {
    const length = buffer.readUInt32BE(offset)
    const type = buffer.toString('ascii', offset + 4, offset + 8)
    const data = buffer.subarray(offset + 8, offset + 8 + length)
    chunks.push({ type, data })
    offset += 12 + length
    if (type === 'IEND') break
  }

  const header = chunks.find((chunk) => chunk.type === 'IHDR')
  if (!header) throw new Error('PNG without IHDR chunk')

  const width = header.data.readUInt32BE(0)
  const height = header.data.readUInt32BE(4)
  const bitDepth = header.data[8]
  const colorType = header.data[9]
  const interlace = header.data[12]

  if (bitDepth !== 8) throw new Error(`unsupported PNG bit depth ${bitDepth}`)
  if (interlace !== 0) throw new Error('interlaced PNGs are not supported')

  const samplesPerPixel = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[colorType]
  if (!samplesPerPixel) throw new Error(`unsupported PNG colour type ${colorType}`)

  const idat = Buffer.concat(chunks.filter((chunk) => chunk.type === 'IDAT').map((chunk) => chunk.data))
  const raw = inflateSync(idat)
  const pixels = unfilter(raw, width, height, samplesPerPixel)

  const rgba = Buffer.alloc(width * height * 4)
  const palette = chunks.find((chunk) => chunk.type === 'PLTE')
  const transparency = chunks.find((chunk) => chunk.type === 'tRNS')

  for (let i = 0; i < width * height; i += 1) {
    const source = i * samplesPerPixel
    const target = i * 4

    if (colorType === 6) {
      rgba[target] = pixels[source]
      rgba[target + 1] = pixels[source + 1]
      rgba[target + 2] = pixels[source + 2]
      rgba[target + 3] = pixels[source + 3]
    } else if (colorType === 2) {
      rgba[target] = pixels[source]
      rgba[target + 1] = pixels[source + 1]
      rgba[target + 2] = pixels[source + 2]
      rgba[target + 3] = 255
    } else if (colorType === 0) {
      rgba[target] = pixels[source]
      rgba[target + 1] = pixels[source]
      rgba[target + 2] = pixels[source]
      rgba[target + 3] = 255
    } else {
      const index = pixels[source]
      rgba[target] = palette ? palette.data[index * 3] : 0
      rgba[target + 1] = palette ? palette.data[index * 3 + 1] : 0
      rgba[target + 2] = palette ? palette.data[index * 3 + 2] : 0
      rgba[target + 3] = transparency && index < transparency.data.length ? transparency.data[index] : 255
    }
  }

  return { width, height, data: rgba, colorType }
}

/* -------------------------------------------------------------------------- */
/* PNG writing                                                                */
/* -------------------------------------------------------------------------- */

function chunk(type, data) {
  const head = Buffer.alloc(8)
  head.writeUInt32BE(data.length, 0)
  head.write(type, 4, 'ascii')
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])), 0)
  return Buffer.concat([head, data, crc])
}

/**
 * Encodes RGBA pixels as a palette PNG (colour type 3).
 * @param {{width: number, height: number, data: Buffer}} image
 * @param {{r: number, g: number, b: number, a: number}[]} palette
 * @param {Uint8Array} indices one palette index per pixel
 */
export function encodePalettePng(image, palette, indices) {
  const { width, height } = image

  const header = Buffer.alloc(13)
  header.writeUInt32BE(width, 0)
  header.writeUInt32BE(height, 4)
  header[8] = 8 // bit depth
  header[9] = 3 // colour type: palette
  header[10] = 0 // compression
  header[11] = 0 // filter
  header[12] = 0 // interlace

  const plte = Buffer.alloc(palette.length * 3)
  palette.forEach((entry, index) => {
    plte[index * 3] = entry.r
    plte[index * 3 + 1] = entry.g
    plte[index * 3 + 2] = entry.b
  })

  // tRNS holds the alpha of the palette entries from the first one, so the
  // semi and fully transparent entries are kept at the front of the palette
  // and only those need an alpha byte.
  let trnsLength = 0
  while (trnsLength < palette.length && palette[trnsLength].a < 255) trnsLength += 1
  const trns = Buffer.alloc(trnsLength)
  for (let i = 0; i < trnsLength; i += 1) trns[i] = palette[i].a

  const stride = width
  const raw = Buffer.alloc(height * (stride + 1))
  for (let y = 0; y < height; y += 1) {
    const row = y * (stride + 1)
    raw[row] = 0 // filter: None
    for (let x = 0; x < stride; x += 1) raw[row + 1 + x] = indices[y * stride + x]
  }

  const idat = deflateSync(raw, { level: 9 })

  return Buffer.concat([
    PNG_SIGNATURE,
    chunk('IHDR', header),
    chunk('PLTE', plte),
    ...(trns.length > 0 ? [chunk('tRNS', trns)] : []),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

/* -------------------------------------------------------------------------- */
/* Quantisation (median cut over RGB + alpha)                                  */
/* -------------------------------------------------------------------------- */

/**
 * Collects the distinct colours of an image with their population.
 * Fully transparent pixels are kept apart: they never take part in the cut and
 * they get a dedicated transparent palette entry.
 */
function collectColors(image) {
  const counts = new Map()
  let transparentPixels = 0

  for (let i = 0; i < image.width * image.height; i += 1) {
    const r = image.data[i * 4]
    const g = image.data[i * 4 + 1]
    const b = image.data[i * 4 + 2]
    const a = image.data[i * 4 + 3]

    if (a === 0) {
      transparentPixels += 1
      continue
    }

    const key = (r << 24) | (g << 16) | (b << 8) | a
    const current = counts.get(key)
    if (current) current.count += 1
    else counts.set(key, { r, g, b, a, count: 1 })
  }

  return { colors: [...counts.values()], transparentPixels }
}

const CHANNELS = ['r', 'g', 'b', 'a']

function bucketRange(bucket) {
  let bestChannel = 'r'
  let bestRange = -1

  for (const channel of CHANNELS) {
    let min = 255
    let max = 0
    for (const color of bucket) {
      if (color[channel] < min) min = color[channel]
      if (color[channel] > max) max = color[channel]
    }
    const range = max - min
    if (range > bestRange) {
      bestRange = range
      bestChannel = channel
    }
  }

  return { channel: bestChannel, range: bestRange }
}

/**
 * Median cut: splits the colour boxes until the requested number of boxes is
 * reached, always cutting the widest channel of the most populated box.
 */
function medianCut(colors, maxBoxes) {
  if (colors.length <= maxBoxes) return colors.map((color) => [color])

  const buckets = [colors.slice()]

  while (buckets.length < maxBoxes) {
    let target = null
    let targetScore = -1

    for (const bucket of buckets) {
      if (bucket.length < 2) continue
      const { range } = bucketRange(bucket)
      if (range <= 0) continue
      const bucketPopulation = bucket.reduce((total, color) => total + color.count, 0)
      const score = range * Math.sqrt(bucketPopulation)
      if (score > targetScore) {
        targetScore = score
        target = bucket
      }
    }

    if (!target) break

    const { channel } = bucketRange(target)
    target.sort((left, right) => left[channel] - right[channel] || right.count - left.count)

    const bucketPopulation = target.reduce((total, color) => total + color.count, 0)
    let accumulated = 0
    let splitAt = 0
    for (let i = 0; i < target.length; i += 1) {
      accumulated += target[i].count
      if (accumulated * 2 >= bucketPopulation) {
        splitAt = i + 1
        break
      }
    }
    if (splitAt <= 0) splitAt = 1
    if (splitAt >= target.length) splitAt = target.length - 1

    const left = target.slice(0, splitAt)
    const right = target.slice(splitAt)

    buckets.splice(buckets.indexOf(target), 1, left, right)
  }

  return buckets
}

/** Weighted average colour of a bucket. */
function averageColor(bucket) {
  let r = 0
  let g = 0
  let b = 0
  let a = 0
  let total = 0

  for (const color of bucket) {
    r += color.r * color.count
    g += color.g * color.count
    b += color.b * color.count
    a += color.a * color.count
    total += color.count
  }

  return {
    r: Math.round(r / total),
    g: Math.round(g / total),
    b: Math.round(b / total),
    a: Math.min(255, Math.max(1, Math.round(a / total))),
  }
}

/** Squared RGBA distance between two colours. */
function distance(left, right) {
  const dr = left.r - right.r
  const dg = left.g - right.g
  const db = left.b - right.b
  const da = left.a - right.a
  return dr * dr + dg * dg + db * db + da * da
}

/**
 * Quantises an image to a palette of at most `maxColors` colours.
 * @returns {{palette: object[], indices: Uint8Array}}
 */
export function quantize(image, maxColors = MAX_PALETTE_ENTRIES) {
  const { colors, transparentPixels } = collectColors(image)
  const transparentEntry = transparentPixels > 0
  const colorBudget = Math.max(1, maxColors - (transparentEntry ? 1 : 0))

  const buckets = medianCut(colors, colorBudget)
  const entries = buckets.map(averageColor)

  // Every distinct colour is mapped to the closest palette entry once.
  const mapping = new Map()
  for (const color of colors) {
    let bestIndex = 0
    let bestDistance = Infinity
    for (let i = 0; i < entries.length; i += 1) {
      const candidate = distance(color, entries[i])
      if (candidate < bestDistance) {
        bestDistance = candidate
        bestIndex = i
      }
    }
    mapping.set((color.r << 24) | (color.g << 16) | (color.b << 8) | color.a, bestIndex)
  }

  // The transparent entries go first (tRNS describes them from the first
  // palette entry) and the opaque ones at the end.
  const order = entries.map((entry, index) => ({ entry, index }))
  if (transparentEntry) order.unshift({ entry: { r: 0, g: 0, b: 0, a: 0 }, index: -1 })
  order.sort((left, right) => {
    if (left.entry.a !== right.entry.a) return left.entry.a - right.entry.a
    return left.index - right.index
  })

  const palette = order.map((item) => item.entry)
  const remap = new Int16Array(order.length)
  order.forEach((item, position) => {
    if (item.index >= 0) remap[item.index] = position
  })

  const transparentIndex = transparentEntry ? order.findIndex((item) => item.index === -1) : -1

  const indices = new Uint8Array(image.width * image.height)
  for (let i = 0; i < image.width * image.height; i += 1) {
    const r = image.data[i * 4]
    const g = image.data[i * 4 + 1]
    const b = image.data[i * 4 + 2]
    const a = image.data[i * 4 + 3]

    if (a === 0) {
      indices[i] = transparentIndex
      continue
    }
    indices[i] = remap[mapping.get((r << 24) | (g << 16) | (b << 8) | a)]
  }

  return { palette, indices }
}

/* -------------------------------------------------------------------------- */
/* Verification                                                                */
/* -------------------------------------------------------------------------- */

/**
 * Compares two RGBA images pixel by pixel.
 * @returns {{mean: number[], max: number[]}}
 */
export function compareImages(original, reencoded) {
  const mean = [0, 0, 0, 0]
  const max = [0, 0, 0, 0]
  const pixels = original.width * original.height

  for (let i = 0; i < pixels; i += 1) {
    for (let channel = 0; channel < 4; channel += 1) {
      const difference = Math.abs(original.data[i * 4 + channel] - reencoded.data[i * 4 + channel])
      mean[channel] += difference
      if (difference > max[channel]) max[channel] = difference
    }
  }

  return { mean: mean.map((value) => value / pixels), max }
}

/* -------------------------------------------------------------------------- */
/* Public API                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Tries every palette size and keeps the smallest result that still stays
 * under the error limit. The biggest palette is not always the smallest file:
 * the palette itself costs bytes.
 */
function searchPalette(original, maxColors, maxChannelError, paletteSizes) {
  let best = null

  for (const size of paletteSizes) {
    if (size > maxColors) continue

    const { palette, indices } = quantize(original, size)
    const encoded = encodePalettePng(original, palette, indices)
    const reencoded = decodePng(encoded)

    if (original.width !== reencoded.width || original.height !== reencoded.height) {
      return { status: 'rejected', reason: 'dimensions changed' }
    }

    const { mean, max } = compareImages(original, reencoded)
    const worst = Math.max(...max)

    if (worst > maxChannelError) {
      // Fewer colours can only make the error worse, so the search stops here.
      if (!best) {
        return {
          status: 'rejected',
          reason: `channel error ${worst} exceeds the limit of ${maxChannelError}`,
        }
      }
      break
    }

    if (!best || encoded.length < best.buffer.length) {
      best = { buffer: encoded, paletteEntries: palette.length, meanError: mean, maxError: max }
    }
  }

  return best ? { status: 'found', best } : { status: 'rejected', reason: 'no palette fits the error limit' }
}

/**
 * Optimises a PNG buffer.
 * @returns {{status: 'optimised'|'kept'|'rejected', buffer: Buffer, report: object}}
 */
export function optimizePngBuffer(buffer, options = {}) {
  const maxColors = options.maxColors ?? MAX_PALETTE_ENTRIES
  const maxChannelError = options.maxChannelError ?? MAX_CHANNEL_ERROR
  const paletteSizes = options.paletteSizes ?? DEFAULT_PALETTE_SIZES

  const original = decodePng(buffer)
  const report = {
    width: original.width,
    height: original.height,
    originalBytes: buffer.length,
    encodedBytes: buffer.length,
    paletteEntries: 0,
    meanError: [0, 0, 0, 0],
    maxError: [0, 0, 0, 0],
  }

  // Re-quantising an already palette PNG would add a second generation of
  // error, so an optimised file is left untouched.
  if (original.colorType === 3) {
    return { status: 'kept', buffer, report: { ...report, reason: 'the PNG is already a palette PNG' } }
  }

  const search = searchPalette(original, maxColors, maxChannelError, paletteSizes)
  if (search.status === 'rejected') {
    return { status: 'rejected', buffer, report: { ...report, reason: search.reason } }
  }

  const { best } = search
  const finalReport = {
    ...report,
    encodedBytes: best.buffer.length,
    paletteEntries: best.paletteEntries,
    meanError: best.meanError,
    maxError: best.maxError,
  }

  if (best.buffer.length >= buffer.length) {
    return { status: 'kept', buffer, report: { ...finalReport, reason: 'the palette PNG is not smaller' } }
  }

  return { status: 'optimised', buffer: best.buffer, report: finalReport }
}

/**
 * Optimises a PNG file in place. The original file is kept when the result is
 * rejected or when it is not smaller.
 */
export function optimizePngFile(path, options = {}) {
  const buffer = readFileSync(path)
  const result = optimizePngBuffer(buffer, options)

  if (result.status === 'optimised') writeFileSync(path, result.buffer)

  return { ...result, path }
}

/* -------------------------------------------------------------------------- */
/* CLI                                                                        */
/* -------------------------------------------------------------------------- */

function formatReport(report) {
  const channels = ['R', 'G', 'B', 'A']
  const mean = channels.map((channel, index) => `${channel} ${report.meanError[index].toFixed(2)}`).join('  ')
  const max = channels.map((channel, index) => `${channel} ${report.maxError[index]}`).join('  ')
  return `mean error: ${mean} | max error: ${max}`
}

export function main(argv = process.argv.slice(2)) {
  const files = argv.length > 0 ? argv : ICON_FILES.map((file) => resolve(ICONS_DIR, file))

  for (const file of files) {
    const path = resolve(file)
    const result = optimizePngFile(path)
    const { report } = result

    if (result.status === 'optimised') {
      console.log(
        `✓ ${path}: ${report.originalBytes} B → ${report.encodedBytes} B ` +
          `(${report.paletteEntries} colours) | ${formatReport(report)}`,
      )
    } else {
      console.log(
        `· ${path}: kept the original (${report.originalBytes} B) — ${result.report.reason} | ${formatReport(report)}`,
      )
    }
  }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
  main()
}

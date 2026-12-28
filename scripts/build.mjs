/**
 * Custom build script for Chrome Extension
 *
 * Build order:
 * 0. Remove the stale artifacts of a previous build from dist
 * 1. bootstrap.ts → Font preload (runs first)
 * 2. content-script.ts → IIFE (script clásico, tiene acceso a customElements)
 * 3. background.ts → ES module (service worker)
 * 4. page-hook.js → IIFE (hook in the PAGE context, minified)
 * 5. Copy manifest.json and the icons to dist
 */

import { build } from 'vite'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { copyFileSync, mkdirSync, existsSync, unlinkSync, rmSync } from 'fs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')
const DIST = resolve(ROOT, 'dist')

const PROCESS_ENV_DEFINES = { 'process.env.NODE_ENV': JSON.stringify('production') }

const SHARED_BUILD_OPTIONS = {
  configFile: false,
  build: {
    outDir: DIST,
    emptyOutDir: false,
  },
  define: PROCESS_ENV_DEFINES,
}

const BUILD_ARTIFACTS = [
  'bootstrap.js',
  'content-script.js',
  'background.js',
  'page-hook.js',
  'manifest.json',
]

const BUILD_ARTIFACT_DIRS = ['icons']

// Ensure dist exists
if (!existsSync(DIST)) {
  mkdirSync(DIST, { recursive: true })
}

function cleanStaleArtifacts() {
  for (const artifact of BUILD_ARTIFACTS) {
    const artifactPath = resolve(DIST, artifact)
    if (existsSync(artifactPath)) {
      unlinkSync(artifactPath)
    }
  }

  for (const artifactDir of BUILD_ARTIFACT_DIRS) {
    const artifactPath = resolve(DIST, artifactDir)
    if (existsSync(artifactPath)) {
      rmSync(artifactPath, { recursive: true, force: true })
    }
  }
}

async function buildLibrary({ entry, name, fileName, plugins = [] }) {
  await build({
    ...SHARED_BUILD_OPTIONS,
    plugins,
    build: {
      ...SHARED_BUILD_OPTIONS.build,
      lib: {
        entry: resolve(ROOT, entry),
        name,
        fileName: () => fileName,
        formats: ['iife'],
      },
      rollupOptions: {
        output: {
          // IIFE format - single self-contained file
          inlineDynamicImports: true,
        },
      },
    },
  })
}

async function buildBootstrap() {
  console.log('Building bootstrap (font preload)...')

  await buildLibrary({
    entry: 'src/bootstrap.ts',
    name: 'EventInspectorBootstrap',
    fileName: 'bootstrap.js',
  })

  console.log('✓ bootstrap.js built')
}

async function buildContentScript() {
  console.log('Building content-script (IIFE)...')

  await buildLibrary({
    entry: 'src/composition/entry.tsx',
    name: 'EventInspector',
    fileName: 'content-script.js',
  })

  console.log('✓ content-script.js built')
}

async function buildBackground() {
  console.log('Building background (ES module)...')

  await build({
    ...SHARED_BUILD_OPTIONS,
    build: {
      ...SHARED_BUILD_OPTIONS.build,
      rollupOptions: {
        input: resolve(ROOT, 'src/background.ts'),
        output: {
          entryFileNames: '[name].js',
          format: 'es',
        },
      },
    },
  })

  console.log('✓ background.js built')
}

function copyToDist(relativeSource, fileName) {
  copyFileSync(resolve(ROOT, relativeSource), resolve(DIST, fileName))
  console.log(`✓ ${fileName} copied`)
}

function copyManifest() {
  copyToDist('manifest.json', 'manifest.json')
}

async function buildPageHook() {
  console.log('Building page-hook (IIFE)...')

  await buildLibrary({
    entry: 'src/page-hook.js',
    name: 'EventInspectorPageHook',
    fileName: 'page-hook.js',
  })

  console.log('✓ page-hook.js built')
}

const ICON_FILES = ['icon16.webp', 'icon32.webp', 'icon48.webp', 'icon128.webp']

function copyIcons() {
  const iconsPath = resolve(ROOT, 'icons')
  if (!existsSync(iconsPath)) {
    return
  }

  const target = resolve(DIST, 'icons')
  mkdirSync(target, { recursive: true })

  for (const file of ICON_FILES) {
    const source = resolve(iconsPath, file)
    if (!existsSync(source)) {
      console.error(`✗ missing icon: icons/${file}`)
      process.exit(1)
    }
    copyFileSync(source, resolve(target, file))
  }

  console.log('✓ icons copied')
}

async function main() {
  console.log('\n📦 Event Inspector - Build\n')

  try {
    cleanStaleArtifacts()
    await buildBootstrap()
    await buildContentScript()
    await buildBackground()
    copyManifest()
    await buildPageHook()
    copyIcons()

    console.log('\n✅ Build complete!\n')
  } catch (error) {
    console.error('\n❌ Build failed:', error)
    process.exit(1)
  }
}

main()

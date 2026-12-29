---
title: Ejecución local
owner: TBD
sources:
  - package.json
  - manifest.json
  - scripts/build.mjs
  - scripts/dev.mjs
  - scripts/verify/serve.mjs
  - scripts/store/**
  - scripts/demo/**
verified: 82e3b07
status: current
---

# Ejecutarlo localmente

Objetivo: desde un clon recién hecho hasta una extensión cargable en Chrome en menos de 15 minutos.

## Requisitos previos

| Herramienta | Versión | Fuente |
|---|---|---|
| Node.js | Compatible con ES2023; el proyecto no fija versión (no hay `.nvmrc` ni campo `engines`). La integración continua usa Node 24 | `tsconfig.json:5` (`"target": "es2023"`), `.github/workflows/ci.yml:28` (`node-version: "24"`) |
| pnpm | Versión no fijada en el repositorio: usa el lockfile `pnpm-lock.yaml`. La integración continua usa 12.14.0 | `package.json`, `.github/workflows/ci.yml:25` |
| Chrome | Versión con soporte de Manifest V3 y `chrome.scripting.executeScript` con `world: "MAIN"` | `manifest.json:2`, `src/background.ts:21-24` |
| Chromium de Playwright | Solo para `pnpm test:e2e` y para los guiones de la tienda y del demo; la CI lo instala en su propio runner con `pnpm exec playwright install --with-deps chromium` (paso de la CI, no un guion del proyecto) | `.github/workflows/ci.yml:47`, `scripts/store/capture-screenshots.mjs:14` |
| `ffmpeg` en el PATH | Solo para `pnpm demo:video` y `pnpm demo:gif` | `scripts/demo/record-demo-video.mjs:75-76`, `scripts/demo/convert-demo-gif.mjs:39-40` |

## Pasos

```bash
# 1. Dependencias
pnpm install

# 2. Typecheck de src/ y de tests/
pnpm typecheck

# 3. Build de la extensión -> dist/
pnpm build

# 4. Cargar en Chrome
#    chrome://extensions -> activar "Modo de desarrollador" -> "Cargar descomprimida"
#    -> seleccionar la carpeta dist/
```

`pnpm build` es `tsc -p tsconfig.json && node scripts/build.mjs` (`package.json:8`): el typecheck de `src/` va dentro del build, mientras que `pnpm typecheck` comprueba además `tests/` con `tsconfig.test.json` (`package.json:15`).

El build es un script propio, no `vite build`: `scripts/build.mjs` borra primero los artefactos anteriores de `dist/` (los cinco ficheros y la carpeta `icons/`; `scripts/build.mjs:48-70`) y después compila en este orden: `bootstrap.js` → `content-script.js` → `background.js` → copia `manifest.json` → compila `page-hook.js` → copia `icons/` (`scripts/build.mjs:178-184`). El page hook **se compila** (IIFE minificado), no se copia tal cual. La salida correcta termina con `✅ Build complete!` (`scripts/build.mjs:186`).

Los iconos son assets estáticos del repositorio: el build solo copia a `dist/icons/` los cuatro WebP que declara el manifiesto (`scripts/build.mjs:151-171`). Si cambia el diseño, se editan a mano los `icons/icon{tamaño}.webp`. La Chrome Web Store exige PNG, así que el icono de la ficha (`store/icon-128.png`) se exporta aparte a PNG.

Para el ciclo de desarrollo con reconstrucción automática y servidor local de demo:

```bash
pnpm dev
```

`pnpm dev` compila, levanta el servidor en `http://127.0.0.1:8177` (variable `PORT` para cambiarlo) y vuelve a compilar cuando cambian `src/`, `public/` o `manifest.json` (`scripts/dev.mjs:18`, `scripts/dev.mjs:52-64`). Ojo: `pnpm dev` invoca `scripts/build.mjs` directamente (`scripts/dev.mjs:22-24`), así que **no** ejecuta `tsc`; el typecheck sigue siendo un paso aparte.

## Guiones disponibles

Todos los comandos del repositorio, tal y como están en `package.json:6-23`:

| Guion | Qué hace |
|---|---|
| `pnpm dev` | Build + servidor local + reconstrucción automática |
| `pnpm build` | `tsc` de `src/` y build de `dist/` |
| `pnpm test` | Build + pruebas de bundle en jsdom + unitarias + de integración |
| `pnpm test:unit` | Solo unitarias (`vitest run tests/unit`) |
| `pnpm test:integration` | Solo de integración (`vitest run tests/integration`) |
| `pnpm test:e2e` | Build + Playwright en Chromium |
| `pnpm test:e2e:only` | Playwright sin volver a compilar (usa el `dist/` que ya hay) |
| `pnpm test:all` | `pnpm test` + `pnpm test:e2e` |
| `pnpm typecheck` | `tsc` de `src/` y de `tests/` |
| `pnpm verify:harness` | Servidor local con la comprobación del bundle (`scripts/verify/harness.html`) |
| `pnpm demo` | Servidor local con las páginas de demo |
| `pnpm store:screenshots` | Capturas de 1280×800 del panel real |
| `pnpm store:promo` | Mosaico de 440×280 y título de 1400×560 |
| `pnpm demo:video` | Vídeo del panel en MP4 (necesita `ffmpeg`) |
| `pnpm demo:gif` | GIF del README a partir del MP4 (necesita `ffmpeg`) |
| `pnpm package:store` | ZIP de publicación en `store/package/` |

## Verificar

| Qué | Cómo | Salida esperada |
|---|---|---|
| Build correcto | `pnpm build` | `✅ Build complete!` (`scripts/build.mjs:186`) |
| Bundle real en jsdom | `pnpm test` | Pruebas de bundle (`scripts/test-bundle.mjs`) + unitarias + de integración en verde |
| Extensión en Chromium real | `pnpm test:e2e` | Playwright carga `dist/` y conduce el panel |
| Extensión a mano | Cargar `dist/` y pulsar el icono en cualquier página | El panel aparece y lista los eventos al interactuar |
| Demo sin extensión | `pnpm demo` y abrir `http://127.0.0.1:8177/demo/inspector-scenario.html` | Página de escenario con un botón por variante de evento |
| Matriz de captura | `pnpm demo` y abrir `http://127.0.0.1:8177/demo/events-lab.html` | Comprobación automática de la matriz de captura |
| Comprobación del bundle en el navegador | `pnpm verify:harness` y abrir `http://127.0.0.1:8177/scripts/verify/harness.html` | El bundle montado responde en la página |
| Paquete de la tienda | `pnpm package:store` | ZIP en `store/package/` con el manifiesto en la raíz |
| Capturas de la tienda | `pnpm store:screenshots` | Tres PNG de 1280×800 en `store/screenshots/` (`scripts/store/capture-screenshots.mjs:20`) |
| Mosaico y título de la tienda | `pnpm store:promo` | PNG de 440×280 y de 1400×560 en `store/promo/` (`scripts/store/capture-promo-assets.mjs:85-86`) |
| GIF del README | `pnpm demo:video && pnpm demo:gif` | `store/video/event-inspector-demo.gif` (el README muestra el GIF, no el MP4) |

Los guiones de la tienda y del vídeo necesitan el bundle construido (`pnpm build`) y el Chromium de Playwright instalado; el vídeo (`pnpm demo:video`) además necesita `ffmpeg` en el PATH. `pnpm store:promo` es la excepción: solo necesita `icons/icon128.webp` (`scripts/store/capture-promo-assets.mjs:20`).

## Problemas frecuentes

| Síntoma | Causa | Solución |
|---|---|---|
| El panel no aparece al pulsar el icono | El content script no está listo y el mensaje `toggle` se pierde | El service worker reintenta a los 500 ms (`src/background.ts:64-70`); si persiste, recargar la pestaña |
| No se capturan `CustomEvent` | El page hook no está inyectado en el contexto MAIN | Comprobar que `dist/page-hook.js` existe (lo compila el build, `scripts/build.mjs:183`) y que la pestaña se ha recargado tras la inyección |
| Los eventos del propio panel aparecen en la lista | El root del panel no está registrado como zona excluida | `setPanelRoot` se llama al montar el panel (`src/composition/entry.tsx:39`); solo falla si el panel se montó sin host |
| `pnpm test` falla antes de las pruebas | El build previo falló | Ejecutar `pnpm build` y leer el error del compilador |
| La demo no carga | El puerto 8177 está ocupado | `PORT=8180 pnpm dev` |
| `pnpm store:screenshots` o `pnpm demo:video` se niegan a arrancar | Falta `dist/content-script.js` | Ejecutar `pnpm build` antes (`scripts/store/capture-screenshots.mjs:26`, `scripts/demo/record-demo-video.mjs:28`) |

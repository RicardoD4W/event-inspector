---
title: Ejecución local
owner: TBD
sources:
  - package.json
  - scripts/build.mjs
  - scripts/dev.mjs
  - scripts/verify/serve.mjs
verified: 556c5e3
status: current
---

# Ejecutarlo localmente

Objetivo: desde un clon recién hecho hasta una extensión cargable en Chrome en menos de 15 minutos.

## Requisitos previos

| Herramienta | Versión | Fuente |
|---|---|---|
| Node.js | Compatible con ES2023 y `node:test`-era moderna; el proyecto no fija versión (no hay `.nvmrc` ni campo `engines`) | `tsconfig.json` (`"target": "es2023"`) |
| pnpm | Versión no fijada en el repositorio; usa el lockfile `pnpm-lock.yaml` | `package.json` |
| Chrome | Versión con soporte de Manifest V3 y `chrome.scripting.executeScript` con `world: "MAIN"` | `manifest.json` |

## Pasos

```bash
# 1. Dependencias
pnpm install

# 2. Typecheck
pnpm typecheck

# 3. Build de la extensión -> dist/
pnpm build

# 4. Cargar en Chrome
#    chrome://extensions -> activar "Modo de desarrollador" -> "Cargar descomprimida"
#    -> seleccionar la carpeta dist/
```

Los iconos son assets estáticos del repositorio: el build solo copia a `dist/icons/` los cuatro WebP que declara el manifiesto (`scripts/build.mjs`). Si cambia el diseño, se editan a mano los `icons/icon{tamaño}.webp`. La Chrome Web Store exige PNG, así que el icono de la ficha (`store/icon-128.png`) se exporta aparte a PNG.

Para el ciclo de desarrollo con reconstrucción automática y servidor local de demo:

```bash
pnpm dev
```

`pnpm dev` compila, levanta el servidor en `http://127.0.0.1:8177` (variable `PORT` para cambiarlo) y vuelve a compilar cuando cambian `src/`, `public/` o `manifest.json` (`scripts/dev.mjs:18`, `scripts/dev.mjs:52-61`).

## Verificar

| Qué | Cómo | Salida esperada |
|---|---|---|
| Build correcto | `pnpm build` | `✅ Build complete!` (`scripts/build.mjs:168`) |
| Bundle real en jsdom | `pnpm test` | Pruebas de bundle (`scripts/test-bundle.mjs`) + unitarias + de integración en verde |
| Extensión en Chromium real | `pnpm test:e2e` | Playwright carga `dist/` y conduce el panel |
| Extensión a mano | Cargar `dist/` y pulsar el icono en cualquier página | El panel aparece y lista los eventos al interactuar |
| Demo sin extensión | `pnpm demo` y abrir `http://127.0.0.1:8177/demo/inspector-scenario.html` | Página de escenario con un botón por variante de evento |
| Paquete de la tienda | `pnpm package:store` | ZIP en `store/package/` con el manifiesto en la raíz |
| Capturas de la tienda | `pnpm store:screenshots` | Tres PNG de 1280×800 en `store/screenshots/` |
| Mosaico y título de la tienda | `pnpm store:promo` | PNG de 440×280 y de 1400×560 en `store/promo/` |
| GIF del README | `pnpm demo:video && pnpm demo:gif` | `store/video/event-inspector-demo.gif` (el README muestra el GIF, no el MP4) |

Los tres guiones de la tienda necesitan el bundle construido (`pnpm build`) y el Chromium de Playwright instalado; el vídeo (`pnpm demo:video`) además necesita `ffmpeg` en el PATH.

## Problemas frecuentes

| Síntoma | Causa | Solución |
|---|---|---|
| El panel no aparece al pulsar el icono | El content script no está listo y el mensaje `toggle` se pierde | El service worker reintenta a los 500 ms (`src/background.ts:62-71`); si persiste, recargar la pestaña |
| No se capturan `CustomEvent` | El page hook no está inyectado en el contexto MAIN | Comprobar que `dist/page-hook.js` existe (se copia en el build, `scripts/build.mjs:140-144`) y que la pestaña se ha recargado tras la inyección |
| Los eventos del propio panel aparecen en la lista | El root del panel no está registrado como zona excluida | `setPanelRoot` se llama al montar (`src/features/panel/PanelHost.tsx:49`); solo falla si el panel se montó sin host |
| `pnpm test` falla antes de las pruebas | El build previo falló | Ejecutar `pnpm build` y leer el error del compilador |
| La demo no carga | El puerto 8177 está ocupado | `PORT=8180 pnpm dev` |

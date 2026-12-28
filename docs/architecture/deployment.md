---
title: Despliegue
owner: TBD
sources:
  - scripts/build.mjs
  - scripts/dev.mjs
  - scripts/store/**
  - scripts/demo/record-demo-video.mjs
  - .github/workflows/**
  - manifest.json
  - package.json
verified: 556c5e3
status: current
---

# Despliegue

No hay entorno de servidor: la «instalación» es una carpeta `dist/` que Chrome carga como extensión desenpaquetada, o un paquete publicado en la Chrome Web Store.

```mermaid
flowchart TB
    dev["Desarrollador"] -->|"pnpm build"| dist["dist/<br/>bootstrap.js, content-script.js,<br/>background.js, page-hook.js,<br/>manifest.json, icons/"]
    dist -->|"Load unpacked"| chrome["Chrome del desarrollador"]
    dist -->|"pnpm package:store"| zip["store/package/<br/>event-inspector-<version>.zip"]
    zip -.->|"carga manual en el panel de la Web Store"| store["Chrome Web Store<br/>(sin credenciales en el repo)"]
```

| Entorno | URL / artefacto | Dónde se ejecuta | Desplegado por | Datos |
|---|---|---|---|---|
| Local (desarrollo) | `dist/` cargado en `chrome://extensions` | Navegador del desarrollador | `pnpm build` | Configuración real del perfil de Chrome del desarrollador |
| Demo local | `http://127.0.0.1:8177/demo/inspector-scenario.html` | Servidor Node local | `pnpm dev` o `pnpm demo` | Ninguno |
| Integración continua | GitHub Actions (`.github/workflows/ci.yml`) | Runner de Ubuntu | `push` o `pull_request` a `master` | Ninguno |
| Política de privacidad | <https://ricardod4w.github.io/event-inspector/privacy-policy.html> | GitHub Pages | `.github/workflows/pages.yml` sobre `store/privacy-policy.md` | Ninguno |
| Producción | [Chrome Web Store](https://chromewebstore.google.com/detail/event-inspector/idpkkomaoijnoajodladlghfidmfbgfj) (`idpkkomaoijnoajodladlghfidmfbgfj`, versión 1.0.0) | Chrome Web Store | Carga manual en el panel de la tienda | Ninguno: la extensión no envía datos |

## Flujo de despliegue

1. `pnpm icons` — regenera los PNG de `icons/` desde el maestro `icons/icon.svg` con Chromium (Playwright). Solo hace falta si cambia el diseño del icono (`package.json:15`, `scripts/generate-icons.mjs:44-70`).
2. `pnpm typecheck` — valida `src/` y `tests/` (`package.json:14`).
3. `pnpm build` — `tsc -p tsconfig.json` y después `node scripts/build.mjs` (`package.json:8`).
4. `pnpm test` — build + pruebas de bundle en jsdom + unitarias y de integración (`package.json:9`).
5. `pnpm test:e2e` — build + Playwright en Chromium con la extensión desenpaquetada (`package.json:12`).
6. Carga manual en `chrome://extensions` → «Load unpacked» → carpeta `dist/`.
7. `pnpm package:store` — empaqueta el `dist/` en `store/package/event-inspector-<version>.zip` con el manifiesto en la raíz del archivo (`package.json:21`, `scripts/store/package-store-zip.mjs`). Es el artefacto que se sube a la Chrome Web Store.

El build es el único punto de entrada: `scripts/build.mjs` limpia los artefactos anteriores de `dist/` (incluida la carpeta `icons/`), compila cada guión y copia el manifiesto, el page hook y los iconos (`scripts/build.mjs:158-168`).

## Integración continua y publicación

- `.github/workflows/ci.yml` ejecuta `pnpm typecheck`, `pnpm test` y `pnpm test:e2e` en cada `push` y `pull_request` a `master`, con pnpm 12.14.0 y Node 24. El workflow no publica nada: solo informa del estado.
- `.github/workflows/pages.yml` renderiza `store/privacy-policy.md` con `scripts/store/build-privacy-page.mjs` y publica el HTML en GitHub Pages.
- La publicación en la Chrome Web Store es manual: no hay credenciales ni API en el repositorio. El flujo es subir el ZIP de `pnpm package:store` al panel de la tienda, escribir la versión y las notas de la versión y pulsar «Publicar».
- El resto de los artefactos de la tienda se genera con guiones propios: `pnpm store:screenshots` (capturas de 1280×800 del panel real), `pnpm store:promo` (mosaico de 440×280 y título de 1400×560) y `pnpm demo:video` (vídeo del panel, requiere `ffmpeg`).
- El README no puede incrustar un `<video>` (GitHub lo elimina del markdown), así que muestra un GIF: `pnpm demo:gif` convierte el MP4 en `store/video/event-inspector-demo.gif` (640 px de ancho, 12 fps, 96 colores) y el MP4 queda como master del slot de promoción de la tienda (`scripts/demo/convert-demo-gif.mjs`).

## Entornos

No hay configuración por entorno: `scripts/build.mjs` define siempre `process.env.NODE_ENV` como `"production"` (`scripts/build.mjs:22`). El único valor configurable en ejecución es `PORT` para el servidor local de demo (`scripts/dev.mjs:52`).

## Preguntas abiertas

- La versión vive en `manifest.json` y en `package.json`, y ambos se suben a mano: nada comprueba que coincidan, aunque el nombre del ZIP sí se deriva de la versión del manifiesto (`scripts/store/package-store-zip.mjs`).
- El paquete de publicación tiene que incluir `dist/icons/`: si se empaqueta solo el manifiesto y los guiones, el `manifest.json:6-11,19-24` apuntará a iconos inexistentes y Chrome cargará la extensión sin icono.
- Los artefactos de `store/` se regeneran siempre desde el panel real: editarlos a mano los desincroniza de la versión publicada.

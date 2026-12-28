---
title: Despliegue
owner: TBD
sources:
  - .github/workflows/**
  - manifest.json
  - package.json
  - scripts/build.mjs
  - scripts/dev.mjs
  - scripts/demo/**
  - scripts/store/**
  - scripts/verify/serve.mjs
verified: 82e3b07
status: current
---

# Despliegue

No hay entorno de servidor: la «instalación» es una carpeta `dist/` que Chrome carga como extensión desenpaquetada, o un paquete publicado en la Chrome Web Store.

El build no es `vite build`: la entrada única es `scripts/build.mjs`, que usa la API de librería de Vite para producir cada artefacto por separado. Tampoco existe un `vite dev`/`vite preview`: `pnpm dev` compila, levanta un servidor local y vuelve a compilar cuando cambian los ficheros vigilados.

```mermaid
flowchart TB
    dev["Desarrollador"] -->|"pnpm build"| dist["dist/<br/>bootstrap.js, content-script.js,<br/>background.js, page-hook.js,<br/>manifest.json, icons/"]
    dev -->|"pnpm dev"| server["Servidor local<br/>127.0.0.1:8177"]
    dist -->|"Load unpacked"| chrome["Chrome del desarrollador"]
    dist -->|"pnpm package:store"| zip["store/package/<br/>event-inspector-<version>.zip"]
    zip -.->|"carga manual en el panel de la Web Store"| store["Chrome Web Store<br/>(sin credenciales en el repo)"]
    push["push / pull_request"] --> ci["GitHub Actions<br/>ci.yml"]
    ci --> pages["GitHub Pages<br/>política de privacidad"]
```

| Entorno | URL / artefacto | Dónde se ejecuta | Desplegado por | Datos |
|---|---|---|---|---|
| Local (desarrollo) | `dist/` cargado en `chrome://extensions` | Navegador del desarrollador | `pnpm build` | Configuración real del perfil de Chrome del desarrollador |
| Demo local | `http://127.0.0.1:8177/demo/inspector-scenario.html` | Servidor Node local | `pnpm dev` (build + servidor + vigilancia) o `pnpm demo` (solo servidor) | Ninguno |
| Integración continua | GitHub Actions (`.github/workflows/ci.yml`) | Runner de Ubuntu | `push` o `pull_request` a `master`, o `workflow_dispatch` | Ninguno |
| Política de privacidad | <https://ricardod4w.github.io/event-inspector/privacy-policy.html> | GitHub Pages | `.github/workflows/pages.yml` sobre `store/privacy-policy.md` | Ninguno |
| Producción | [Chrome Web Store](https://chromewebstore.google.com/detail/event-inspector/idpkkomaoijnoajodladlghfidmfbgfj) (`idpkkomaoijnoajodladlghfidmfbgfj`) | Chrome Web Store | Carga manual en el panel de la tienda | Ninguno: la extensión no envía datos del usuario (la única petición de red es la tipografía, ver [Contexto del sistema](c4-context.md)) |

La versión publicada está en tres sitios y se suben a mano: `manifest.json:4`, `package.json:4` y `store/listing.md:12` declaran `1.1.0`. Nada comprueba que coincidan; el nombre del ZIP sí sale de la versión del manifiesto (`scripts/store/package-store-zip.mjs:130`).

## Flujo de despliegue

1. `pnpm typecheck` — valida `src/` y `tests/` con `tsc` (`package.json:15`).
2. `pnpm build` — `tsc -p tsconfig.json` y después `node scripts/build.mjs` (`package.json:8`). El build limpia los artefactos anteriores de `dist/` (los cinco ficheros y la carpeta `icons/`; `scripts/build.mjs:33-61`) y compila en este orden: `bootstrap.js` → `content-script.js` → `background.js` → copia `manifest.json` → compila `page-hook.js` → copia `icons/` (`scripts/build.mjs:176-186`). El page hook se compila a IIFE minificado, no se copia tal cual.
3. `pnpm test` — build + pruebas de bundle en jsdom + unitarias y de integración (`package.json:9`).
4. `pnpm test:e2e` — build + Playwright en Chromium con la extensión desenpaquetada (`package.json:12`).
5. Carga manual en `chrome://extensions` → «Load unpacked» → carpeta `dist/`.
6. `pnpm package:store` — empaqueta el `dist/` en `store/package/event-inspector-<version>.zip` con el manifiesto en la raíz del archivo (`package.json:22`, `scripts/store/package-store-zip.mjs`). Es el artefacto que se sube a la Chrome Web Store; el nombre del archivo sale de la versión del manifiesto (`scripts/store/package-store-zip.mjs:130`).

Para desarrollo, `pnpm dev` (`package.json:7`) sustituye al paso 2: compila, arranca el servidor local en el puerto 8177 y recompila cuando cambian `src/`, `public/` o `manifest.json` (`scripts/dev.mjs:18,52-64`).

## Integración continua y publicación

- `.github/workflows/ci.yml` tiene dos trabajos en `ubuntu-latest`, con `pnpm/action-setup@v4` (pnpm 12.14.0) y `actions/setup-node@v4` (Node 24), y `pnpm install --frozen-lockfile` en ambos:
  - `test`: `pnpm typecheck` y después `pnpm test`.
  - `e2e`: `pnpm exec playwright install --with-deps chromium` y después `pnpm test:e2e`.
  Se disparan en `push` y `pull_request` contra `master` y también de forma manual con `workflow_dispatch`. El workflow no publica nada: solo informa del estado.
- `.github/workflows/pages.yml` se dispara en `push` a `master` cuando cambian `store/privacy-policy.md`, `scripts/store/build-privacy-page.mjs` o el propio workflow, y también de forma manual. Renderiza el Markdown con `node scripts/store/build-privacy-page.mjs --out site`, publica `site/` como artefacto de Pages y lo despliega en el entorno `github-pages`.
- La publicación en la Chrome Web Store es manual: no hay credenciales ni API en el repositorio. El flujo es subir el ZIP de `pnpm package:store` al panel de la tienda, escribir la versión y las notas de la versión y pulsar «Publicar».
- El resto de los artefactos de la tienda se genera con guiones propios: `pnpm store:screenshots` (capturas de 1280×800 del panel real, `scripts/store/capture-screenshots.mjs:20`), `pnpm store:promo` (mosaico de 440×280 y título de 1400×560, `scripts/store/capture-promo-assets.mjs:85-86`) y `pnpm demo:video` (vídeo del panel en 1280×800, requiere `ffmpeg`, `scripts/demo/record-demo-video.mjs:22`).
- El README no puede incrustar un `<video>` (GitHub lo elimina del markdown), así que muestra un GIF: `pnpm demo:gif` convierte el MP4 en `store/video/event-inspector-demo.gif` (640 px de ancho, 12 fps, 96 colores) y el MP4 queda como master del slot de promoción de la tienda (`scripts/demo/convert-demo-gif.mjs:22-24`).

## Entornos

No hay configuración por entorno: `scripts/build.mjs` define siempre `process.env.NODE_ENV` como `"production"` (`scripts/build.mjs:22`). El único valor configurable en ejecución es `PORT` para los servidores locales: 8177 para `pnpm dev` y `pnpm demo` (`scripts/dev.mjs:52`, `scripts/verify/serve.mjs:46`), 8188 para las capturas de la tienda (`scripts/store/capture-screenshots.mjs:19`) y 8189 para el vídeo del demo (`scripts/demo/record-demo-video.mjs:21`).

## Preguntas abiertas

- La versión vive en `manifest.json` y en `package.json`, y ambos se suben a mano: nada comprueba que coincidan, aunque el nombre del ZIP sí se deriva de la versión del manifiesto (`scripts/store/package-store-zip.mjs:130`). La ficha de la tienda (`store/listing.md:12`) se actualiza a mano en la misma revisión. ¿Quién actualiza la ficha en cada publicación? TBD (owner: …).
- `store/package/` está en `.gitignore`: el ZIP es un artefacto de build y se regenera con `pnpm build && pnpm package:store`.
- El paquete de publicación tiene que incluir `dist/icons/`: si se empaqueta solo el manifiesto y los guiones, el `manifest.json:6-11,19-24` apuntará a iconos inexistentes y Chrome cargará la extensión sin icono.
- Los artefactos de `store/` se regeneran siempre desde el panel real: editarlos a mano los desincroniza de la versión publicada.

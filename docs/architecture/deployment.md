---
title: Despliegue
owner: TBD
sources:
  - scripts/build.mjs
  - scripts/dev.mjs
  - manifest.json
  - package.json
verified: 035211c
status: current
---

# Despliegue

No hay entorno de servidor: la «instalación» es una carpeta `dist/` que Chrome carga como extensión desenpaquetada, o un paquete publicado en la Chrome Web Store.

```mermaid
flowchart TB
    dev["Desarrollador"] -->|"pnpm build"| dist["dist/<br/>bootstrap.js, content-script.js,<br/>background.js, page-hook.js, manifest.json"]
    dist -->|"Load unpacked"| chrome["Chrome del desarrollador"]
    dist -.->|"paquete de publicación"| store["Chrome Web Store<br/>(sin configuración en el repo)"]
```

| Entorno | URL / artefacto | Dónde se ejecuta | Desplegado por | Datos |
|---|---|---|---|---|
| Local (desarrollo) | `dist/` cargado en `chrome://extensions` | Navegador del desarrollador | `pnpm build` | Configuración real del perfil de Chrome del desarrollador |
| Demo local | `http://127.0.0.1:8177/demo/inspector-scenario.html` | Servidor Node local | `pnpm dev` o `pnpm demo` | Ninguno |
| Producción | — | Chrome Web Store | No definido en el repositorio | — |

## Flujo de despliegue

1. `pnpm typecheck` — valida `src/` y `tests/` (`package.json:11`).
2. `pnpm build` — `tsc -p tsconfig.json` y después `node scripts/build.mjs` (`package.json:8`).
3. `pnpm test` — build + pruebas de bundle en jsdom + unitarias y de integración (`package.json:10`).
4. `pnpm test:e2e` — build + Playwright en Chromium con la extensión desenpaquetada (`package.json:12`).
5. Carga manual en `chrome://extensions` → «Load unpacked» → carpeta `dist/`.

El build es el único punto de entrada: `scripts/build.mjs` limpia los artefactos anteriores de `dist/`, compila cada guión y copia el manifiesto (`scripts/build.mjs:137-147`).

## Entornos

No hay configuración por entorno: `scripts/build.mjs` define siempre `process.env.NODE_ENV` como `"production"` (`scripts/build.mjs:22`). El único valor configurable en ejecución es `PORT` para el servidor local de demo (`scripts/dev.mjs:52`).

## Preguntas abiertas

- No hay workflows de CI (`.github/`) en el repositorio: no se sabe qué se ejecuta automáticamente en cada push.
- No hay empaquetado (`zip`) ni publicación automatizada: el proceso de salida a producción está sin definir.

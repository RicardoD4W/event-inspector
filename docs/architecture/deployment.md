---
title: Despliegue
owner: TBD
sources:
  - scripts/build.mjs
  - scripts/dev.mjs
  - manifest.json
  - package.json
verified: 93016bb
status: current
---

# Despliegue

No hay entorno de servidor: la «instalación» es una carpeta `dist/` que Chrome carga como extensión desenpaquetada, o un paquete publicado en la Chrome Web Store.

```mermaid
flowchart TB
    dev["Desarrollador"] -->|"pnpm build"| dist["dist/<br/>bootstrap.js, content-script.js,<br/>background.js, page-hook.js,<br/>manifest.json, icons/"]
    dist -->|"Load unpacked"| chrome["Chrome del desarrollador"]
    dist -.->|"paquete de publicación"| store["Chrome Web Store<br/>(sin configuración en el repo)"]
```

| Entorno | URL / artefacto | Dónde se ejecuta | Desplegado por | Datos |
|---|---|---|---|---|
| Local (desarrollo) | `dist/` cargado en `chrome://extensions` | Navegador del desarrollador | `pnpm build` | Configuración real del perfil de Chrome del desarrollador |
| Demo local | `http://127.0.0.1:8177/demo/inspector-scenario.html` | Servidor Node local | `pnpm dev` o `pnpm demo` | Ninguno |
| Producción | — | Chrome Web Store | No definido en el repositorio | — |

## Flujo de despliegue

1. `pnpm icons` — regenera los PNG de `icons/` desde el maestro `icons/icon.svg` con Chromium (Playwright). Solo hace falta si cambia el diseño del icono (`package.json:15`, `scripts/generate-icons.mjs:44-70`).
2. `pnpm typecheck` — valida `src/` y `tests/` (`package.json:14`).
3. `pnpm build` — `tsc -p tsconfig.json` y después `node scripts/build.mjs` (`package.json:8`).
4. `pnpm test` — build + pruebas de bundle en jsdom + unitarias y de integración (`package.json:9`).
5. `pnpm test:e2e` — build + Playwright en Chromium con la extensión desenpaquetada (`package.json:12`).
6. Carga manual en `chrome://extensions` → «Load unpacked» → carpeta `dist/`.

El build es el único punto de entrada: `scripts/build.mjs` limpia los artefactos anteriores de `dist/` (incluida la carpeta `icons/`), compila cada guión y copia el manifiesto, el page hook y los iconos (`scripts/build.mjs:158-168`).

## Entornos

No hay configuración por entorno: `scripts/build.mjs` define siempre `process.env.NODE_ENV` como `"production"` (`scripts/build.mjs:22`). El único valor configurable en ejecución es `PORT` para el servidor local de demo (`scripts/dev.mjs:52`).

## Preguntas abiertas

- No hay workflows de CI (`.github/`) en el repositorio: no se sabe qué se ejecuta automáticamente en cada push.
- No hay empaquetado (`zip`) ni publicación automatizada: el proceso de salida a producción está sin definir.
- El paquete de publicación tiene que incluir `dist/icons/`: si se empaqueta solo el manifiesto y los guiones, el `manifest.json:6-11,19-24` apuntará a iconos inexistentes y Chrome cargará la extensión sin icono.

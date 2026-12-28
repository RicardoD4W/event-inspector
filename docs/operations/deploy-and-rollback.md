---
title: Despliegue y reversión
owner: TBD
sources:
  - package.json
  - manifest.json
  - scripts/build.mjs
  - scripts/store/package-store-zip.mjs
  - .github/workflows/**
verified: 82e3b07
status: current
---

# Despliegue y reversión

La reversión de una extensión de navegador consiste en volver a cargar un `dist/` anterior: no hay migraciones de datos ni estado en servidor. El reparto entre entornos y el orden de build están en [Despliegue](../architecture/deployment.md); aquí está el procedimiento de publicación y de vuelta atrás.

## Despliegue

1. `pnpm typecheck` — valida `src/` y `tests/` (`package.json:15`).
2. `pnpm test` — build + pruebas de bundle en jsdom + unitarias + de integración (`package.json:9`).
3. `pnpm test:e2e` — build + Playwright en Chromium con la extensión desenpaquetada (`package.json:12`).
4. `pnpm build` — genera `dist/`: `tsc -p tsconfig.json` y después `scripts/build.mjs`, que limpia los artefactos anteriores y compila `bootstrap.js` → `content-script.js` → `background.js` → `manifest.json` → `page-hook.js` → `icons/` (`package.json:8`, `scripts/build.mjs:48-70`, `scripts/build.mjs:178-184`).
5. Carga en Chrome: `chrome://extensions` → «Load unpacked» → carpeta `dist/`.

### Integración continua

`.github/workflows/ci.yml` se dispara en `push` y `pull_request` contra `master`, y también de forma manual con `workflow_dispatch`. Los dos trabajos corren en `ubuntu-latest` con `pnpm/action-setup@v4` (pnpm 12.14.0), `actions/setup-node@v4` (Node 24) y `pnpm install --frozen-lockfile`:

| Trabajo | Pasos | Qué cubre |
|---|---|---|
| `test` | `pnpm typecheck` y `pnpm test` | Typecheck de `src/` y `tests/`, bundle en jsdom, unitarias e integración |
| `e2e` | `pnpm exec playwright install --with-deps chromium` y `pnpm test:e2e` | Extensión desenpaquetada en Chromium real |

El workflow no publica nada: solo informa del estado. `.github/workflows/pages.yml` es el único que publica, y solo la política de privacidad: se dispara en `push` a `master` cuando cambian `store/privacy-policy.md`, `scripts/store/build-privacy-page.mjs` o el propio workflow, renderiza el Markdown con `node scripts/store/build-privacy-page.mjs --out site` y despliega `site/` en el entorno `github-pages`.

### Versión

La versión vive en dos sitios y se sube a mano: `package.json:4` y `manifest.json:4`, los dos en `1.1.0`. Ningún guion del repositorio lee `package.json`, así que nada comprueba que ambas coincidan; el nombre del ZIP sí se deriva de la versión del manifiesto (`scripts/store/package-store-zip.mjs:130`).

> Inferred: la incoherencia entre las dos versiones es un error de proceso, no una intentionalidad; conviene fijar cuál es la fuente de verdad (el manifiesto, que es la que ve Chrome) antes de la siguiente publicación.

## Verificar

| Comprobación | Comando | Criterio |
|---|---|---|
| Artefactos presentes | `ls dist` | `bootstrap.js`, `content-script.js`, `background.js`, `page-hook.js`, `manifest.json`, `icons/icon{16,32,48,128}.webp` |
| Manifiesto correcto | `node -e "console.log(require('./dist/manifest.json'))"` | `manifest_version: 3`, service worker de tipo `module` (`manifest.json:13-16`) |
| Captura en navegador real | `pnpm test:e2e` | Playwright monta el panel y captura un evento nativo |
| Regresión de selección | `pnpm test` | La suite comprueba que la selección de Settings filtra la captura (`scripts/test-bundle.mjs`) |
| Paquete de publicación | `pnpm package:store` | ZIP en `store/package/` con `manifest.json` en la raíz y los nueve ficheros del artefacto (`scripts/store/package-store-zip.mjs:19-29`) |
| Integración continua | `pnpm typecheck && pnpm test && pnpm test:e2e` | Mismo contrato que ejecuta `.github/workflows/ci.yml` |

## Reversión

1. Conservar el `dist/` bueno antes de reconstruir: `cp -r dist dist.backup`.
2. Reconstruir con el código anterior, sin tocar la rama de trabajo:

   ```bash
   git switch --detach <commit-anterior>
   pnpm build
   ```

3. En `chrome://extensions`, pulsar «Recargar» sobre la extensión; para volver a una versión anterior, cargar la carpeta `dist.backup` con «Load unpacked».

No hay migraciones que revertir: la única persistencia es `event-inspector-config` en `chrome.storage.local` (`src/features/configuration/ConfigStore.ts:11`). Si una versión nueva cambia el formato de la configuración, el cambio se deshace limpiando esa clave desde la consola del service worker o restaurando el valor anterior; la migración heredada (`enabledCategories` → `enabledEvents`) solo lee, nunca borra el formato anterior (`src/features/configuration/ConfigStore.ts:24-36`).

## Publicación

El empaquetado está automatizado y la carga en la tienda es manual:

1. `pnpm build` y `pnpm package:store` generan `store/package/event-inspector-<version>.zip` (`package.json:22`, `scripts/store/package-store-zip.mjs`). El ZIP contiene `manifest.json`, `background.js`, `bootstrap.js`, `content-script.js`, `page-hook.js` y los cuatro iconos (`scripts/store/package-store-zip.mjs:19-29`); `store/package/` está en `.gitignore` (`.gitignore:40`) porque es un artefacto de build.
2. En el panel de la Chrome Web Store, «Upload new version» → subir ese ZIP.
3. Escribir la versión y las notas de la versión → «Publish».

No hay credenciales ni automatismo de publicación en el repositorio: el proceso de salida a producción depende de una persona con acceso al panel de la tienda. La lista de comprobaciones previa está en `store/listing.md` (sección 7) y el reparto de cada fichero de publicación, en `store/README.md`.

> Inferred: la Chrome Web Store solo admite publicar una versión mayor que la publicada, de modo que una reversión en la tienda consistiría en publicar una versión nueva que restaure el comportamiento anterior, no en volver a subir el ZIP viejo. TBD (owner: …).

## Preguntas abiertas

- La versión publicada se declara en `manifest.json:4`, `package.json:4` y `store/listing.md:12`, los tres en `1.1.0`. Se suben a mano y nada comprueba que coincidan. ¿Quién actualiza la ficha en cada publicación? TBD (owner: …).
- Ningún guion comprueba que `package.json` y `manifest.json` lleven la misma versión. ¿Se añade una comprobación al CI? TBD (owner: …).
- La reversión en la tienda está sujeta a la regla de versiones de la Chrome Web Store, que este repositorio no codifica. ¿Cuál es el procedimiento acordado? TBD (owner: …).

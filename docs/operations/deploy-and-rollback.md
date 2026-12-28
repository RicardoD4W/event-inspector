---
title: Despliegue y reversión
owner: TBD
sources:
  - scripts/build.mjs
  - package.json
  - manifest.json
verified: 556c5e3
status: current
---

# Despliegue y reversión

La reversión de una extensión de navegador consiste en volver a cargar un `dist/` anterior: no hay migraciones de datos ni estado en servidor.

## Despliegue

1. `pnpm typecheck` — valida `src/` y `tests/` (`package.json:14`).
2. `pnpm test` — build + pruebas de bundle en jsdom + unitarias + de integración (`package.json:9`).
3. `pnpm test:e2e` — build + Playwright en Chromium con la extensión desenpaquetada (`package.json:12`).
4. `pnpm build` — genera `dist/` (`package.json:8`).
5. Carga en Chrome: `chrome://extensions` → «Load unpacked» → carpeta `dist/`.

## Verificar

| Comprobación | Comando | Criterio |
|---|---|---|
| Artefactos presentes | `ls dist` | `bootstrap.js`, `content-script.js`, `background.js`, `page-hook.js`, `manifest.json`, `icons/icon{16,32,48,128}.webp` |
| Manifiesto correcto | `node -e "console.log(require('./dist/manifest.json'))"` | `manifest_version: 3`, service worker de tipo `module` |
| Captura en navegador real | `pnpm test:e2e` | Playwright monta el panel y captura un evento nativo |
| Regresión de selección | `pnpm test` | La suite comprueba que la selección de Settings filtra la captura |
| Paquete de publicación | `pnpm package:store` | ZIP en `store/package/` con `manifest.json` en la raíz |
| Integración continua | `pnpm typecheck && pnpm test && pnpm test:e2e` | Mismo contrato que ejecuta `.github/workflows/ci.yml` |

## Reversión

1. Conservar el `dist/` bueno antes de reconstruir: `cp -r dist dist.backup`.
2. Reconstruir con el código anterior: `git checkout <commit-anterior> -- src/ scripts/ manifest.json icons/ && pnpm build`.
3. En `chrome://extensions`, pulsar «Recargar» sobre la extensión; para volver a una versión anterior, cargar el `dist.backup` con «Load unpacked».

No hay migraciones que revertir: la única persistencia es `event-inspector-config` en `chrome.storage.local`. Si una versión nueva cambia el formato de la configuración, el cambio se deshace limpiando esa clave desde la consola del service worker o restaurando el valor anterior; la migración heredada (`enabledCategories` → `enabledEvents`) solo lee, nunca borra el formato anterior (`src/features/configuration/ConfigStore.ts:24-36`).

## Publicación

El empaquetado está automatizado y la carga en la tienda es manual:

1. `pnpm build` y `pnpm package:store` generan `store/package/event-inspector-<version>.zip` (`package.json:21`, `scripts/store/package-store-zip.mjs`).
2. En el panel de la Chrome Web Store, «Upload new version» → subir ese ZIP.
3. Escribir la versión y las notas de la versión → «Publish».

No hay credenciales ni automatismo de publicación en el repositorio: el proceso de salida a producción depende de una persona con acceso al panel de la tienda. La versión vive en `manifest.json` y en `package.json`, y se suben a mano en ambos. La CI (`.github/workflows/ci.yml`) valida typecheck, tests y e2e en cada push y pull request, pero no publica nada.

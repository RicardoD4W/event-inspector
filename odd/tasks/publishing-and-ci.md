# Feature: Publicar la política de privacidad y añadir CI (event-inspector)

Dos unidades encadenadas: dejar la política de privacidad accesible en una URL
pública y pegar esa URL en la ficha de la tienda; después, automatizar las
comprobaciones del proyecto con un workflow de CI.

## Specs

- S1: «haz el punto 1 y depues sigue con el workflow» — el punto 1 era publicar
  la política de privacidad y rellenar su URL en `store/listing.md`; el
  «workflow» es el de integración continua que faltaba en el repositorio.
- S2: la política debe quedar accesible sin autenticación y desde el propio
  repositorio, sin depender de un servicio de terceros.
- S3: la página publicada se genera desde `store/privacy-policy.md`, que sigue
  siendo la única fuente del texto.
- S4: `store/listing.md` (sección 1) y `store/README.md` deben llevar la URL
  final, no un «pending».
- S5: el CI ejecuta las comprobaciones reales del proyecto: `pnpm typecheck`,
  `pnpm test` y `pnpm test:e2e`.
- S6: el job de e2e necesita el Chromium de Playwright instalado.
- S7: se respeta el gestor del proyecto (pnpm y su lockfile), sin `npm` ni
  `yarn`.
- S8: el paquete de publicación es un ZIP con el `manifest.json` en la raíz,
  generado de forma reproducible y sin dependencias añadidas.

## Tasks

| ID | Specs | Tarea | Ruta | Commit |
| --- | --- | --- | --- | --- |
| T1 | S2, S3 | Script que convierte la política en una página HTML publicable | inline | `e596cd3` |
| T2 | S2 | Workflow de GitHub Pages que publica la política | inline | `e596cd3` |
| T3 | S4 | URL real en `store/listing.md` y `store/README.md` | inline | `d8360b0` |
| T4 | S5, S6, S7 | Workflow de CI con typecheck, test y e2e | inline | `4a0a1cd` |
| T5 | S5 | Verificación: CI en verde en GitHub y suite local en verde | inline | `c471496` + registro en este commit |
| T6 | S8 | Empaquetado del ZIP para la Chrome Web Store, reproducible y sin dependencias | inline | `fc3953f` |

## Log

- L1 (petición original, verbatim): «haz el punto 1 y depues sigue con el
  workflow»
- L2 (contexto): el repositorio no tiene workflows; `has_pages` es `false` y no
  existe directorio `.github/`.
- L3 (decisión): la política se publica con GitHub Pages desde el propio
  repositorio, en lugar de un gist o un servicio externo: la URL es estable,
  versionada con el código y no depende de una cuenta personal ajena al
  proyecto.
- L4 (decisión): el HTML se genera desde el Markdown con un script del
  repositorio, para que la política tenga una sola fuente de verdad.
- L5 (riesgo): `actions/configure-pages` con `enablement: true` necesita
  permisos `pages: write` e `id-token: write`; si el repositorio no permite
  habilitar Pages desde Actions, el despliegue falla y habría que activar la
  fuente «GitHub Actions» en los ajustes.
- L6 (incidente): el primer despliegue falló con «Resource not accessible by
  integration»: el `GITHUB_TOKEN` no puede crear el sitio de Pages. Se resolvió
  creando el sitio con la API de GitHub (`POST /repos/{owner}/{repo}/pages`
  con `build_type: workflow`) desde la cuenta con permisos de administración;
  el workflow ya encuentra el sitio y despliega.
- L7 (ejecución): la política está publicada y accesible sin autenticación en
  <https://ricardod4w.github.io/event-inspector/privacy-policy.html>
  (HTTP 200), generada desde `store/privacy-policy.md`.
- L8 (decisión): el CI usa `pnpm/action-setup` con la versión `12.14.0` (la del
  pnpm local) pasada en el propio workflow, con Node 24 y caché de pnpm; el job
  de e2e instala el Chromium de Playwright con
  `playwright install --with-deps chromium`.
- L9 (incidente): el primer CI falló en ambos jobs con
  `ERR_PNPM_FROZEN_LOCKFILE_WITH_OUTDATED_LOCKFILE`: añadir
  `"packageManager": "pnpm@12.14.0"` a `package.json` hace que pnpm 12 rastree
  el gestor como `packageManagerDependencies` y reescriba el `pnpm-lock.yaml`
  con un bloque duplicado, dejando el lockfile desactualizado. Arreglo: quitar
  el campo del manifiesto (el lockfile vuelve a su estado original) y fijar la
  versión en el workflow.
- L10 (verificación): run `52116645182` en verde: job «Typecheck, bundle and
  unit/integration tests» y job «End-to-end tests in Chromium», ambos
  `success`; la publicación de la política (`52116364771`) también en verde.
- L11 (advertencia de GitHub): las acciones usadas (`checkout@v4`,
  `setup-node@v4`, `pnpm/action-setup@v4`, `configure-pages@v5`,
  `upload-artifact@v4`) apuntan a Node 20, que GitHub ha marcado como
  obsoleto; funcionan porque el runner las fuerza a Node 24, pero conviene
  subirlas a la major siguiente cuando exista.
- L12 (decisión): el ZIP se escribe con un escritor ZIP propio
  (`scripts/store/package-store-zip.mjs`) en lugar de añadir una dependencia
  como `archiver` o `jszip`: son unas 120 líneas, el resultado es
  determinista (fecha fija en las entradas) y el proyecto no crece.
- L13 (ejecución): `release/event-inspector-1.0.0.zip` con 9 ficheros y 90 kB;
  el paquete se verificó extrayéndolo y cargándolo en Chromium con Playwright:
  el service worker se registra, el panel se abre con el encabezado
  «Event Inspector» y el manifiesto declara la versión 1.0.0.
- L14 (verificación): CI en verde tras el commit de empaquetado (run
  `52116…`, ambos jobs `success`).

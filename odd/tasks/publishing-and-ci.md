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

## Tasks

| ID | Specs | Tarea | Ruta | Commit |
| --- | --- | --- | --- | --- |
| T1 | S2, S3 | Script que convierte la política en una página HTML publicable | inline | pendiente |
| T2 | S2 | Workflow de GitHub Pages que publica la política | inline | pendiente |
| T3 | S4 | URL real en `store/listing.md` y `store/README.md` | inline | pendiente |
| T4 | S5, S6, S7 | Workflow de CI con typecheck, test y e2e | inline | pendiente |
| T5 | S5 | Verificación: CI en verde en GitHub y suite local en verde | inline | pendiente |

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

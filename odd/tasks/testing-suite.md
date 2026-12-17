# Feature: Testing suite — unit, integration, e2e (event-inspector)

Suite de pruebas en tres capas para el Event Inspector: unitarios sobre
funciones puras, integración sobre componentes React y E2E en Chromium real
con la extensión cargada.

## Specs

- S1: «vale hagamos test unitarios de integracion y e2e» — el proyecto debe
  tener las tres capas: unitarios, integración y E2E.
- S2: «tenemos test unitarios funcionales y e2e?» — verificación previa: no
  hay tests unitarios (ni Vitest/Jest, ni ficheros `*.test.*`), el único banco
  automatizado es `scripts/test-bundle.mjs` (bundle real en jsdom) y no existe
  E2E automatizado; `SPECS/VERIFICATION.md` afirma "Tests Automatizados
  (Playwright)" sin que Playwright esté instalado ni configurado, así que el
  documento está obsoleto y debe reflejar el estado real.
- S3: el build es `pnpm build` (`tsc -p tsconfig.json` + `scripts/build.mjs`) y
  produce `dist/`; la extensión se carga en Chrome desde `dist/`. El banco
  actual `scripts/test-bundle.mjs` se conserva como capa de integración del
  artefacto compilado y no se rompe (`pnpm test` sigue en verde).
- S4: `AGENTS.md` documenta los comandos del proyecto; tras el cambio debe
  seguir siendo cierto (comandos de test por capa).
- S5: el runner de tests y el browser de Playwright se instalan como
  devDependencies del proyecto, con el gestor de paquetes ya en uso (pnpm, sin
  mixing de gestores) y sin artefactos de build dentro de las carpetas de
  código.

## Tasks

| ID | Specs | Tarea | Ruta | Commit |
|---|---|---|---|---|
| T1 | S1, S4, S5 | Base de infraestructura: devDependencies (`vitest`, `@testing-library/react`, `@testing-library/dom`, `@playwright/test`), `vitest.config.ts`, `playwright.config.ts` y scripts `test:unit`, `test:integration`, `test:e2e`, `test` | inline | pendiente |
| T2 | S1, S3 | Extraer las funciones puras a módulos testeables (`formatDetail`, `eventsToCategories`/`categoriesToEvents`, geometría del highlight) y escribir los tests unitarios en `tests/unit/` | worker | pendiente |
| T3 | S1, S3 | Tests de integración de componentes con Vitest + jsdom + Testing Library en `tests/integration/` (panel, settings con filtro, detalle, payload, badges) | worker | pendiente |
| T4 | S1, S3 | Tests E2E con Playwright en `tests/e2e/`: extensión cargada desde `dist/` en Chromium y flujo de UI del panel sobre la página de demo | worker | pendiente |
| T5 | S1, S2, S4 | Cierre: `pnpm test` ejecuta unit + integración, `pnpm test:e2e` aparte; documentar los comandos en `AGENTS.md` y corregir `SPECS/VERIFICATION.md` con el estado real | inline | pendiente |

## Log

- L1 (petición original, verbatim): «vale hagamos test unitarios de integracion y e2e»
- L2 (petición anterior, verbatim): «tenemos test unitarios funcionales y e2e?»
- L3 (hallazgo previo): el repo solo tiene `scripts/test-bundle.mjs` (70 checks
  sobre el bundle real en jsdom), `scripts/verify/harness.html` (banco manual) y
  `demo/events-lab.html` (self-check). No hay unit tests ni E2E; Playwright no
  está instalado pese a lo que afirma `SPECS/VERIFICATION.md`.
- L4 (decisión): las tres capas se apoyan en un único runner (Vitest) para
  unit + integración, y Playwright queda para E2E porque necesita un Chromium
  real con extensiones.
- L5 (decisión): el banco existente `scripts/test-bundle.mjs` se conserva
  intacto como prueba del artefacto compilado; la nueva capa de integración
  prueba componentes y no lo sustituye.
- L6 (decisión): para poder testear en unitario, `formatDetail`,
  `eventsToCategories` y la geometría del inset del highlight se extraen a
  módulos propios sinexports; es el único cambio de código de producción que
  exige la suite, y no altera comportamiento.
- L7 (riesgo): instalar `@playwright/test` descarga un Chromium (~150 MB) y
  los tests E2E requieren `pnpm build` previo; por eso el E2E va en su propio
  script y no en `pnpm test`.

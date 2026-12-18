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
| T1 | S1, S4, S5 | Base de infraestructura: devDependencies (`vitest`, `@testing-library/react`, `@testing-library/dom`, `@playwright/test`), `vitest.config.ts`, `playwright.config.ts` y scripts `test:unit`, `test:integration`, `test:e2e`, `test` | inline | `007efac` chore(test): add vitest and playwright test infrastructure |
| T2 | S1, S3 | Extraer las funciones puras a módulos testeables (`formatDetail`, `eventsToCategories`/`categoriesToEvents`, geometría del highlight) y escribir los tests unitarios en `tests/unit/` | worker | `63415d9` refactor(domain): move the event category catalogue to the domain layer + `795dd2a` test(unit): cover formatDetail, categories, highlight geometry and css selector |
| T3 | S1, S3 | Tests de integración de componentes con Vitest + jsdom + Testing Library en `tests/integration/` (panel, settings con filtro, detalle, payload, badges) | worker | `dd31c7d` test(integration): cover the panel components with testing library |
| T4 | S1, S3 | Tests E2E con Playwright en `tests/e2e/`: extensión cargada desde `dist/` en Chromium y flujo de UI del panel sobre la página de demo | worker | `e8f86a9` test(e2e): cover the extension and the panel in a real chromium |
| T5 | S1, S2, S4 | Cierre: `pnpm test` ejecuta unit + integración, `pnpm test:e2e` aparte; documentar los comandos en `AGENTS.md` y corregir `SPECS/VERIFICATION.md` con el estado real | inline | `007efac` + `b025d1d` |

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
- L8 (incidente): durante la ejecución, `SPECS/` desapareció del árbol de
  trabajo sin que ningún cambio del plan lo justificara; se restauró desde
  git (`git checkout -- SPECS/`) y se reaplicaron las ediciones de documento
  de la sesión. Se dio aviso a los tres subagentes para que no toquen rutas
  fuera de su superficie ni ejecuten comandos git destructivos.
- L9 (ejecución T1): infraestructura lista — `vitest` 5.1, `@playwright/test`
  1.66, `@testing-library/react` 16.3, `vitest.config.ts` (jsdom, globals),
  `playwright.config.ts`, `tsconfig.test.json` para el typecheck de los tests
  y los scripts `test`, `test:unit`, `test:integration`, `test:e2e`,
  `test:all` y `typecheck`. Chromium de Playwright descargado.
- L10 (ejecución T3): 13 tests de integración en 4 ficheros
  (`tests/integration/`), todos en verde; cubren el botón de volver como
  icono, el filtro de búsqueda de settings con auto-despliegue, el payload
  como bloque formateado, la activación con teclado y el hueco de los grupos
  vacíos.
- L11 (límite de slice): la rama `refactor/clean-architecture-ui` acumula
  7251 líneas authored desde `master` (lockfiles excluidos), muy por encima
  del slice de ~400 líneas. La entrega se hará encadenada (PRs por bloque),
  no en un único PR.
- L12 (ejecución T2): 24 tests unitarios en 4 ficheros (`tests/unit/`):
  `formatDetail` (payload JSON en cadena, objeto, cadena simple, null,
  undefined, valor no serializable), conversiones de categorías
  (`eventsToCategories`, `categoriesToEvents`), geometría del highlight
  (`insetRect`, `scaleBox`) y `getCssSelector`. Verde.
- L13 (desviación T2): el catálogo de categorías estaba en
  `src/infrastructure/event-capture/EventCategories.ts` y la capa de
  aplicación lo importaba, invirtiendo la regla de dependencia. Se movió a
  `src/domain/entities/EventCategories.ts` (es conocimiento de dominio) y se
  eliminó el helper muerto `getEventsForCategories`, sustituido por
  `categoriesToEvents`. Commit `63415d9`.
- L14 (estado de verificación tras T2 y T3): `pnpm typecheck` limpio,
  `pnpm test` → 70/70 checks del bundle + 37 tests de Vitest (8 ficheros).
- L15 (ejecución T4): 5 tests E2E con Playwright en `tests/e2e/`:
  service worker MV3 y manifest de la extensión compilada, apertura del panel
  en una página de fixture por el canal de mensajes de la extensión, y flujo
  de UI del panel sobre la página de demo (filtro de búsqueda en settings,
  payload del detalle y control de volver con icono). Verde y sin
  dependencia de orden (`--repeat-each=2` en verde).
- L16 (desviación T4, documentada): el click real en el icono de la barra no
  lo puede simular Playwright, y `chrome.action.onClicked.dispatch` sí
  dispara el listener real del service worker pero no concede `activeTab`, por
  lo que la inyección falla con el manifest de `dist/` tal cual. El test de
  apertura del panel usa una copia temporal de `dist/` con
  `host_permissions: ["<all_urls>"]` añadidos solo a la copia; los bundles
  (background, bootstrap, content-script, page-hook) son el build real. El
  service worker sí se verifica contra el `dist/` sin modificar.
- L17 (cierre T5): `pnpm test:e2e` compila `dist/` antes de lanzar Playwright;
  `test-results/`, `playwright-report/` y `blob-report/` quedan ignorados.
  `AGENTS.md` documenta los comandos por capa y `SPECS/VERIFICATION.md`
  refleja el estado real de las tres capas.

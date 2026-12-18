# Feature: Clean Architecture UI refactor (event-inspector)

Refactor de la capa de presentación del Event Inspector siguiendo la spec
`SPECS/archive/clean-architecture/clean-arch.md`, más el triaje de la carpeta de especificaciones del
proyecto.

## Specs

- S1: «vamos a meterle un refactor de buenas practicas» — la refactorización se
  guía por `SPECS/archive/clean-architecture/clean-arch.md` (estructura objetivo de `src/presentation/ui/`)
  y por el tracker previo `PROGRESS_CLEAN_ARCH.md` (fases 3 a 6 pendientes).
- S2: «mira si la car`peta SPEC/ sirve ara algo y si no la borramos» — SPECS
  `SPECS/` se conserva porque contiene specs activas, el sistema de diseño
  (`DESIGN.md`), la página de prueba manual (`test-custom-events.html`) y el
  índice de verificación; solo se archivan las specs de cambios completados y
  se versiona el directorio.
- S3: `SPECS/archive/clean-architecture/clean-arch.md` exige estructura objetivo:
  `ui/theme.ts`, `ui/styles/components.ts`, `ui/hooks/useNavigation.ts`,
  `ui/shared/{Header,BackButton}.tsx`, `ui/pages/EventList/`, `ui/pages/EventDetail/`.
- S4: `SPECS/archive/settings-fixes/settings-fixes.md` exige que el botón minimize exista también en la
  vista de Settings y que el título muestre «Event Inspector ⚡» completo.
- S5: `SPECS/archive/settings-enhanced/settings-enhanced.md` exige categorías colapsadas por defecto,
  selección granular por evento y contador «X/Y».
- S6: `AGENTS.md` describe la arquitectura y los comandos; debe seguir siendo
  cierto tras el refactor.
- S7: el build es `pnpm build` (`tsc -p tsconfig.json` + `scripts/build.mjs`) y
  la extensión se carga en Chrome desde `dist/`.

## Tasks

| ID | Specs | Tarea | Ruta | Commit |
|---|---|---|---|---|
| T1 | S2 | Triaje de SPECS: índice, archivo de specs completadas, versionado del directorio y de `AGENTS.md`, `PROGRESS.md` → `SPECS/VERIFICATION.md` | inline | `6454064` docs(specs): index specs, archive completed changes, version project docs |
| T2 | S3, S7 | Centralizar theme y estilos: borrar `THEME`/`TIMING`/`styles` locales de `Panel.tsx` y mapear a `ui/theme.ts` + `ui/styles/components.ts` sin cambio de comportamiento | inline | `fe77f9b` refactor(ui): centralize theme and component styles |
| T3 | S3 | Extraer `ui/pages/EventList/` y `ui/pages/EventDetail/` desde `Panel.tsx` | inline | `4827e9e` refactor(ui): extract event list and detail pages |
| T4 | S3, S4, S5 | Adoptar `ui/shared/Header.tsx` y `ui/hooks/useNavigation.ts` conservando los requisitos de Settings | inline | `df33156` refactor(ui): adopt shared header and navigation hook |
| T5 | S3 | Limpieza: borrar `src/infrastructure/event-capture/page-hook.ts` (código muerto), estilos no usados y el objeto `styles` vacío | inline | `7de70fa` chore(ui): remove dead page hook and duplicated theme |
| T6 | S6, S7 | Verificación: build limpio, banco funcional del bundle compilado y actualización de `AGENTS.md` | inline | `46c0f52` docs(agents): refresh architecture notes after refactor |

## Log

- L1 (petición original, verbatim): «vamos a meterle un refactor de buenas practicas y mira si la car`peta SPEC/ sirve ara algo y si no la borramos»
- L2 (decisión): SPECS **no** se borra; se conserva, se indexa, se archivan las
  specs del cambio ya completado «captura total de CustomEvents» y se deja de
  ignorar en `.gitignore` (`SPECS/*` y `AGENTS.md` estaban fuera del control de
  versiones, con riesgo real de pérdida).
- L3 (decisión): `PROGRESS.md` se renombra a `SPECS/VERIFICATION.md`; upstream
  ya lo había borrado (`2da1c30 Delete PROGRESS.md`) y el fichero local estaba
  modificado en staging, lo que garantiza un conflicto al rebase.
- L4 (desviación documentada): `SPECS/archive/clean-architecture/clean-arch.md` prevé `pages/*/styles.ts`
  por página; se implementa una fuente única de estilos
  (`ui/styles/components.ts`) para no reintroducir la duplicación que el
  refactor elimina.
- L5 (estado previo): rama `master` con 6 commits sin pushear, 1 commit por
  detrás de `origin/master`, un bloque de trabajo en staging (feature de
  Settings) y el refactor Clean Architecture en ficheros sin versionar.
  Rama de trabajo: `refactor/clean-architecture-ui`.
- L6 (ejecución): T1-T5 ejecutados y verificados con `pnpm build` (exit 0) y
  `scripts/verify/harness.html` (banco funcional del bundle compilado, ahora
  versionado en el repo). `Panel.tsx` baja de 1285 a 250 líneas.
- L7 (desviación): la delegación de T4 a un subagente no fue posible
  (`Writer bootstrap requires the original safe project root`); T4 se ejecutó
  en línea.
- L8 (limpieza): `src/infrastructure/event-capture/page-hook.ts` era una copia
  muerta del hook real (`src/page-hook.js`, el que copia el build); se elimina.
  `PROGRESS_CLEAN_ARCH.md` queda sustituido por este documento.
- L9 (verificación T6): banco funcional en verde (montaje del panel, captura
  nativa y custom, canal de `page-hook`, navegación lista → detalle → lista,
  lista → Settings → lista, minimize con título completo) y build limpio desde
  cero sin errores de TypeScript.
- L10 (cierre de la feature): la tabla de tareas queda sin ninguna fila
  pendiente: T1-T6 están cerradas y commiteadas (`6454064`, `fe77f9b`,
  `4827e9e`, `df33156`, `7de70fa` y `docs(agents): refresh architecture notes
  after refactor`). El documento `SPECS/archive/clean-architecture/clean-arch.md` pasa a estado
  «Completada» en `SPECS/README.md`; la arquitectura que describe sigue vigente
  en el código, así que el documento se conserva como registro.
- L11 (cierre documental, 18/12/2026): las cuatro specs ya terminadas o
  sustituidas (`clean-arch.md`, `settings-fixes.md`, `settings-scroll.md` y
  `settings-enhanced.md`) se archivan en `SPECS/archive/<cambio>/` con su
  banner de estado, y `SPECS/README.md` queda con la tabla de activas (solo
  `SPEC.md`, `DESIGN.md`, `VERIFICATION.md` y el fixture manual) y la de
  archivo. `SPECS/` no se borra: `SPEC.md`, `DESIGN.md` (fuente de
  `src/presentation/ui/theme.ts`), `VERIFICATION.md` y
  `test-custom-events.html` siguen vigentes y referenciados desde `AGENTS.md`
  y `demo/README.md`. Las casillas obsoletas se actualizan: los «Pendientes a
  decisión» de `SPEC.md` pasan a «Limitaciones conocidas (aceptadas)» según la
  decisión L43 de la feature de simplificación estructural, el roadmap de
  `SPEC.md` se etiqueta como funcionalidades futuras y la sección de
  accesibilidad de `DESIGN.md` refleja lo que ya está implementado (ARIA,
  navegación por teclado) y lo que no (`:focus-visible` y anuncios a lector de
  pantalla). Verificación del estado: `pnpm typecheck` y `pnpm test` en verde
  (banco 75/75, 95 tests).
- L12 (decisión del humano, 18/12/2026): «elimina los specs/ ya esta todo
  cerrado» — `SPECS/` se elimina por completo, sin archivo. Se borran
  `SPEC.md`, `DESIGN.md`, `VERIFICATION.md`, `README.md` y `archive/**`. El
  único fichero con valor funcional que no se destruye es el fixture manual
  `test-custom-events.html`, que se traslada a `demo/test-custom-events.html`
  (donde ya viven las demás páginas de prueba manual) y se actualizan las
  referencias en `AGENTS.md` y `demo/README.md`. Los documentos borrados siguen
  consultables en el historial de git (`git show 035211c:SPECS/SPEC.md`,
  `git show 035211c:SPECS/DESIGN.md`, `git show 035211c:SPECS/VERIFICATION.md`).
  Las rutas `SPECS/...` que aparecen en los logs de estos trackers son
  referencias históricas a ficheros ya eliminados. La documentación de
  arquitectura que sí se mantiene en `docs/` se reanccla a las fuentes que
  sobreviven (`AGENTS.md`, `src/**`, `odd/tasks/**`).

# Feature: Structural simplification (event-inspector)

Simplificación estructural del Event Inspector a partir de la auditoría: eliminar
defectos de comportamiento, deuda técnica y sobreingeniería sin perder
funcionalidad.

## Specs

- S1: «revisa la estructura del proyecto en busca de defecto antipatrones , deuda
  tecnica o sobreingenieria con el fin de simplificar y hacer más mantenible la
  extension web que estamos creando» — la revisión ya está hecha y documentada
  (18 hallazgos: H1-H3, M1-M6, O1-O5, L1-L4); esta feature ejecuta las
  simplificaciones.
- S2: «Todo, con sobreingeniería y bajas» — alcance elegido: se aplican los
  hallazgos altos, medios, de sobreingeniería y de severidad baja, no solo los
  altos.
- S3: «Que el filtro aplique de verdad» — decisión sobre H1: la selección de
  categorías de Settings debe filtrar realmente lo que se captura.
- S4: no se pierde comportamiento: `pnpm test` (bundle + unit + integración) y
  `pnpm test:e2e` deben quedar en verde tras cada rebanada; el banco jsdom
  (`scripts/test-bundle.mjs`), la suite unitaria y la E2E son la red de
  seguridad de este refactor.
- S5: el plan es el del proyecto: `SPECS/clean-arch.md` (capas domain →
  application → infrastructure → presentation, dependencias hacia dentro) y
  `AGENTS.md` (comandos y arquitectura) siguen siendo la referencia.
- S6: los cambios se aplican en rebanadas revisables (un commit por bloque),
  sin tocar lo que ya es correcto: pureza del dominio, extractores con unit
  tests, accesibilidad de `CollapsibleRow`, banco jsdom y suite E2E.

## Tasks

| ID | Specs | Tarea | Ruta | Commit |
|---|---|---|---|---|
| T1 | S1, S2, S4 | H3 + L1 + O5: borrar andamiaje muerto del template (`index.html` → entry real, `src/style.css`, `src/assets/**`, `src/shared/types.ts`, `src/store/`, `src/types/`), exports muertos y barrels sin importadores; derivar `EventCategory` del catálogo | `src/domain/**`, `index.html`, `src/style.css`, `src/assets/**`, `src/shared/**`, `src/store/**`, `src/types/**`, barrels | pendiente |
| T2 | S1, S2, S4 | O1 + O2: una sola fuente de verdad del build (Vite o scripts, no ambos) y polyfill de `process.env` definido una vez | `vite.config.ts`, `scripts/build.mjs`, `scripts/dev.mjs`, `src/bootstrap.ts` | pendiente |
| T3 | S1, S2, S4 | M4 + M5 + M6 + O4 + L2 + L3 + L4 en la UI: separar responsabilidades de `SettingsPanel` y `content-script`, mover estilos inline a `styles/components.ts`, constants de layout, `VirtualScroll` → `ScrollList`, unificar `DomTree`/`ComposedPathTree`, iconos importados en `Header`, fuera el hook de transición duplicado | `src/presentation/ui/**` | pendiente |
| T4 | S1, S3, S4 | H1: la selección de categorías de Settings filtra realmente la captura (set de listeners derivado de `EVENT_CATEGORIES` ∩ habilitadas, re-vinculado al cambiar la config), con test primero | `src/infrastructure/event-capture/**`, `src/infrastructure/store/**`, `src/presentation/entry/content-script.tsx` | pendiente |
| T5 | S1, S2, S4 | H2 + M2 + M1 + O3: un solo sistema de highlight, un solo dialecto de selectores, borrado del puerto sin implementación y `ConfigStore` con una sola promesa memoizada; costuras de test (`toCustomEventRecord`, factoría de captura) | `src/presentation/entry/content-script.tsx`, `src/page-hook.js`, `src/infrastructure/css-selector/**`, `src/application/**` | pendiente |
| T6 | S1, S4, S6 | Cierre: suite completa en verde, `SPECS/VERIFICATION.md` y `SPECS/SPEC.md` al día, `AGENTS.md` coherente | docs | pendiente |

## Log

- L1 (petición original, verbatim): «revisa la estructura del proyecto en busca de defecto antipatrones , deuda tecnica o sobreingenieria con el fin de simplificar y hacer más mantenible la extension web que estamos creando»
- L2 (decisión de alcance): «Todo, con sobreingeniería y bajas» → se aplican H1-H3, M1-M6, O1-O5 y L1-L4.
- L3 (decisión sobre H1): «Que el filtro aplique de verdad» → es un cambio de
  comportamiento; requiere test primero (RED) que demuestre que la config no
  afecta a la captura.
- L4 (auditoría): 18 hallazgos con evidencia `path:line`; los tres altos
  verificados a mano contra el código antes de aplicar nada.
- L5 (riesgo): T3 y T4/T5 tocan la UI y la captura a la vez. Se ejecutan en
  oleadas con superficies disjuntas y la suite completa se verifica entre oleadas.
- L6 (no tocar): pureza del dominio, `highlightGeometry`/`formatDetail`/
  `categories` con sus unit tests, accesibilidad de `CollapsibleRow`, banco
  jsdom y suite E2E.

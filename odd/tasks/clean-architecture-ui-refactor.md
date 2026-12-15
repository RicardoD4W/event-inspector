# Feature: Clean Architecture UI refactor (event-inspector)

Refactor de la capa de presentación del Event Inspector siguiendo la spec
`SPECS/clean-arch.md`, más el triaje de la carpeta de especificaciones del
proyecto.

## Specs

- S1: «vamos a meterle un refactor de buenas practicas» — la refactorización se
  guía por `SPECS/clean-arch.md` (estructura objetivo de `src/presentation/ui/`)
  y por el tracker previo `PROGRESS_CLEAN_ARCH.md` (fases 3 a 6 pendientes).
- S2: «mira si la car`peta SPEC/ sirve ara algo y si no la borramos» — SPECS
  `SPECS/` se conserva porque contiene specs activas, el sistema de diseño
  (`DESIGN.md`), la página de prueba manual (`test-custom-events.html`) y el
  índice de verificación; solo se archivan las specs de cambios completados y
  se versiona el directorio.
- S3: `SPECS/clean-arch.md` exige estructura objetivo:
  `ui/theme.ts`, `ui/styles/components.ts`, `ui/hooks/useNavigation.ts`,
  `ui/shared/{Header,BackButton}.tsx`, `ui/pages/EventList/`, `ui/pages/EventDetail/`.
- S4: `SPECS/settings-fixes.md` exige que el botón minimize exista también en la
  vista de Settings y que el título muestre «Event Inspector ⚡» completo.
- S5: `SPECS/settings-enhanced.md` exige categorías colapsadas por defecto,
  selección granular por evento y contador «X/Y».
- S6: `AGENTS.md` describe la arquitectura y los comandos; debe seguir siendo
  cierto tras el refactor.
- S7: el build es `pnpm build` (`tsc -p tsconfig.json` + `scripts/build.mjs`) y
  la extensión se carga en Chrome desde `dist/`.

## Tasks

| ID | Specs | Tarea | Ruta | Commit |
|---|---|---|---|---|
| T1 | S2 | Triaje de SPECS: índice, archivo de specs completadas, versionado del directorio y de `AGENTS.md`, `PROGRESS.md` → `SPECS/VERIFICATION.md` | inline | `docs(specs): index specs, archive completed changes, version docs` |
| T2 | S3, S7 | Centralizar theme y estilos: borrar `THEME`/`TIMING`/`styles` locales de `Panel.tsx` y mapear a `ui/theme.ts` + `ui/styles/components.ts` sin cambio de comportamiento | inline | `refactor(ui): centralize theme and component styles` |
| T3 | S3 | Extraer `ui/pages/EventList/` y `ui/pages/EventDetail/` desde `Panel.tsx` | inline | `refactor(ui): extract event list and detail pages` |
| T4 | S3, S4, S5 | Adoptar `ui/shared/Header.tsx` y `ui/hooks/useNavigation.ts` conservando los requisitos de Settings | inline | `refactor(ui): adopt shared header and navigation hook` |
| T5 | S3 | Limpieza: borrar `src/infrastructure/event-capture/page-hook.ts` (código muerto), estilos no usados y el objeto `styles` vacío | inline | `chore(ui): remove dead page hook and unused styles` |
| T6 | S6, S7 | Verificación: build limpio, banco funcional del bundle compilado y actualización de `AGENTS.md` | inline | `docs(agents): refresh architecture notes after refactor` |

## Log

- L1 (petición original, verbatim): «vamos a meterle un refactor de buenas practicas y mira si la car`peta SPEC/ sirve ara algo y si no la borramos»
- L2 (decisión): SPECS **no** se borra; se conserva, se indexa, se archivan las
  specs del cambio ya completado «captura total de CustomEvents» y se deja de
  ignorar en `.gitignore` (`SPECS/*` y `AGENTS.md` estaban fuera del control de
  versiones, con riesgo real de pérdida).
- L3 (decisión): `PROGRESS.md` se renombra a `SPECS/VERIFICATION.md`; upstream
  ya lo había borrado (`2da1c30 Delete PROGRESS.md`) y el fichero local estaba
  modificado en staging, lo que guarantees un conflicto al rebase.
- L4 (desviación documentada): `SPECS/clean-arch.md` prevé `pages/*/styles.ts`
  por página; se implementa una fuente única de estilos
  (`ui/styles/components.ts`) para no reintroducir la duplicación que el
  refactor elimina.
- L5 (estado previo): rama `master` con 6 commits sin pushear, 1 commit por
  detrás de `origin/master`, un bloque de trabajo en staging (feature de
  Settings) y el refactor Clean Architecture en ficheros sin versionar.
  Rama de trabajo: `refactor/clean-architecture-ui`.

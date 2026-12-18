# SPECS — índice

Especificaciones del Event Inspector. Este directorio está versionado en git: es la
fuente de verdad del *qué* se espera de cada cambio, junto con los trackers de
progreso.

## Activas

| Documento | Cambio | Estado |
|---|---|---|
| `clean-arch.md` | Reorganización de la capa de presentación (Clean Architecture) | Completada — ver `odd/tasks/clean-architecture-ui-refactor.md` (T1-T6) |
| `settings-enhanced.md` | Panel de Settings con selección granular por evento | Sustituida por la taxonomía de interfaces nativas (ver `SPEC.md`); el documento se conserva como registro |
| `settings-fixes.md` | Ajustes finales de Settings (título, BackButton inline, botón minimize) | Implementada |
| `settings-scroll.md` | Scroll estilizado en Settings | Implementada |
| Taxonomía de interfaces nativas | Agrupación de los eventos nativos por la interfaz del DOM (MDN) | Completada — la spec vive en `SPEC.md` (§ «Taxonomía de interfaces nativas») y el avance en `odd/tasks/native-event-interface-taxonomy.md` (T1-T13) |
| `DESIGN.md` | Sistema de diseño: paleta Nord, tipografías, timings, componentes | Vigente (fuente de `src/presentation/ui/theme.ts`) |
| `SPEC.md` | Especificación general del producto y changelog de cambios | Vigente |
| `VERIFICATION.md` | Resultado de la verificación manual en Chrome (antes `PROGRESS.md`) | Vigente |
| `test-custom-events.html` | Página de prueba manual de captura de eventos | Fixture manual |

## Archivo

| Documento | Cambio | Estado |
|---|---|---|
| `archive/custom-event-capture/SPEC-captura-custom.md` | Captura total de CustomEvents | Completado |
| `archive/custom-event-capture/DESIGN-captura-custom.md` | Diseño del patch de `dispatchEvent` | Completado |
| `archive/custom-event-capture/PROPOSAL-captura-custom.md` | Propuesta y alternativas evaluadas | Completado |
| `archive/custom-event-capture/SDD-custom-event-capture.md` | Ciclo SDD de la captura de custom events | Completado |

Los documentos archivados se conservan como registro de decisiones; no son
criterio de aceptación vigente.

## Reglas

- Una spec por cambio. Los cambios completados se archivan, no se borran.
- El estado de avance de un refactor grande vive en `odd/tasks/<feature>.md`.
- `AGENTS.md` es la guía operativa del proyecto y también está versionado.

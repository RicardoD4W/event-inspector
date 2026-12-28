---
title: "0004 — Capas Clean Architecture con dependencias hacia dentro"
owner: TBD
sources:
  - AGENTS.md
  - src/features/events/nativeInterfaceTree.ts
  - src/shared/EventStore.ts
verified: 556c5e3
status: superseded
superseded_by: 0005
---

# 0004. Capas Clean Architecture con dependencias hacia dentro

> **Obsoleto.** Sustituido por
> [0005](0005-screaming-architecture-por-features.md) el 2026-12-28: el
> código se organiza por feature, no por capas técnicas. Este ADR se conserva
> como registro de la decisión anterior.

- **Status:** accepted
- **Date:** 2026-12-17 (fecha del refactor Clean Architecture, T1-T6)
- **Deciders:** TBD
- **Affects:** todas las [funcionalidades](../features/event-capture/README.md)
- **Origen de la decisión:** reconstruido a partir de `AGENTS.md` y del tracker `odd/tasks/clean-architecture-ui-refactor.md` (eliminado el 2026-12-27, consultable en el historial de git); no procede de una conversación registrada.

## Contexto

La aplicación mezcla captura, estado, persistencia y UI en un mismo nivel de módulos. Con el tamaño actual del código, cualquier cambio en la interfaz arrastraba lógica de negocio, y la lógica de negocio no se podía probar sin DOM.

## Decisión

El código se organiza en cuatro capas con dependencias **hacia dentro**: `presentation → infrastructure → application → domain`. El dominio no importa nada del resto (`AGENTS.md`, § Architecture).

| Capa | Ubicación | Responsabilidad |
|---|---|---|
| Dominio | `src/domain/entities/` | Entidades y tipos puros: `EventRecord`, `AppConfig`, catálogo de interfaces nativas, catálogo heredado |
| Aplicación | `src/application/` | Lógica de negocio pura: construcción del árbol de interfaces, filtro por búsqueda |
| Infraestructura | `src/infrastructure/` | Detalles externos: captura de eventos, dialecto de selectores, almacén de estado, persistencia en `chrome.storage` |
| Presentación | `src/presentation/` | React: entry point, host del panel, páginas, componentes compartidos, hooks, estilos |

La entrada al producto son cuatro guiones que el build produce desde `src/` (`scripts/build.mjs:137-147`).

## Alternativas consideradas

| Opción | Por qué no |
|---|---|
| Estructura por tipo (`components/`, `hooks/`, `utils/`) | Mezcla dominio, infraestructura y UI; no expresa la dirección de dependencias |
| Dominio dependiente del DOM (`EventRecord` con `Element`) | El dominio no se puede probar sin DOM; se acepta como limitación documentada (tracker `odd/tasks/structure-simplification.md`, L43, eliminado el 2026-12-27) |
| Un único módulo `application` con el mapeo categoría ↔ evento | Con la taxonomía por interfaces, el mapeo por categorías desapareció; hoy solo quedan el árbol y el filtro (`src/features/events/nativeInterfaceTree.ts`) |

## Consecuencias

- **A favor:** la lógica de negocio se prueba sin DOM (árbol de interfaces, dialecto de selectores, geometría del resaltado).
- **En contra:** el entidad de dominio depende del DOM (`EventRecord.targetElement`, `src/shared/EventRecord.ts:13`), lo que rompe la pureza del dominio; está asumido y documentado.
- **Seguimiento:** cualquier módulo nuevo debe colocarse en la capa correcta y no puede importar hacia fuera (tracker `odd/tasks/clean-architecture-ui-refactor.md`, T3, eliminado el 2026-12-27).

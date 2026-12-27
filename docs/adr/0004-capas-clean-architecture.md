---
title: "0004 — Capas Clean Architecture con dependencias hacia dentro"
owner: TBD
sources:
  - AGENTS.md
  - historial de git (tracker `odd/tasks/clean-architecture-ui-refactor.md`, eliminado el 2026-12-27)
  - src/application/nativeInterfaces.ts
  - src/infrastructure/store/StateStore.ts
verified: 93016bb
status: current
---

# 0004. Capas Clean Architecture con dependencias hacia dentro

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
| Un único módulo `application` con el mapeo categoría ↔ evento | Con la taxonomía por interfaces, el mapeo por categorías desapareció; hoy solo quedan el árbol y el filtro (`src/application/nativeInterfaces.ts`) |

## Consecuencias

- **A favor:** la lógica de negocio se prueba sin DOM (árbol de interfaces, dialecto de selectores, geometría del resaltado).
- **En contra:** el entidad de dominio depende del DOM (`EventRecord.targetElement`, `src/domain/entities/EventRecord.ts:13`), lo que rompe la pureza del dominio; está asumido y documentado.
- **Seguimiento:** cualquier módulo nuevo debe colocarse en la capa correcta y no puede importar hacia fuera (tracker `odd/tasks/clean-architecture-ui-refactor.md`, T3, eliminado el 2026-12-27).

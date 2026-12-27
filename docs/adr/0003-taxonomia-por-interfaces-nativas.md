---
title: "0003 — Taxonomía por interfaces nativas en lugar de categorías funcionales"
owner: TBD
sources:
  - AGENTS.md
  - historial de git (tracker `odd/tasks/native-event-interface-taxonomy.md`, eliminado el 2026-12-27)
  - src/domain/entities/NativeEventInterfaces.ts
  - src/domain/entities/LegacyEventCategories.ts
verified: 5b4c613
status: current
---

# 0003. Taxonomía por interfaces nativas en lugar de categorías funcionales

- **Status:** accepted
- **Date:** TBD (no consta en el repositorio; el tracker del cambio se eliminó el 2026-12-27 y sigue en el historial de git)
- **Deciders:** TBD
- **Affects:** [selección de eventos](../features/settings-selection/README.md), [captura de eventos](../features/event-capture/README.md)
- **Origen de la decisión:** reconstruido a partir de `AGENTS.md` y de las specs del cambio; no procede de una conversación registrada.

## Contexto

La primera versión de Ajustes agrupaba los eventos nativos en categorías funcionales (Document, Mouse Actions, Hover, Touch, Media, WebSocket, Worker, IndexedDB…). Esa agrupación era arbitraria: `click` estaba en «Mouse Actions» y `pointerdown` en «Pointer Action», aunque ambos son `PointerEvent` en el DOM. La clasificación real de un evento es la interfaz a la que pertenece según MDN, y las interfaces forman una jerarquía por herencia.

## Decisión

La agrupación de los eventos nativos sigue la taxonomía de interfaces del DOM: cada interfaz declara su interfaz padre y la lista de eventos que le pertenecen (`src/domain/entities/NativeEventInterfaces.ts:7`). `src/domain/entities/NativeEventInterfaces.ts` es la única fuente de verdad; la UI no mantiene su propia lista.

El árbol se construye en la capa de aplicación (`buildNativeInterfaceTree`, `src/application/nativeInterfaces.ts:13`) y la casilla de una interfaz alterna todos los eventos de su subárbol (`src/presentation/ui/hooks/useEventSelection.ts:41`).

La configuración persistida guarda **nombres de evento**, no ids de categoría (`AppConfig.enabledEvents`, `src/domain/entities/AppConfig.ts:19`). La configuración heredada se migra una vez, al leerla, resolviendo cada id de categoría a sus eventos (`src/infrastructure/store/ConfigStore.ts:20-29`); el catálogo heredado sobrevive solo para esa migración (`src/domain/entities/LegacyEventCategories.ts`).

## Alternativas consideradas

| Opción | Por qué no |
|---|---|
| Mantener las categorías funcionales junto a las interfaces | Dos formas de agrupar el mismo evento obligan a decidir cuál manda en cada pantalla |
| Guardar la selección por ids de interfaz | El árbol puede cambiar (MDN añade interfaces) y la selección quedaría obsoleta; los nombres de evento son estables |
| Migrar el formato heredado al vuelo cada vez | La configuración debe ser un único formato; la migración ocurre una vez y el resultado se persiste |

## Consecuencias

- **A favor:** la agrupación refleja el modelo real del DOM; el checkbox de una interfaz tiene un significado exacto («todos los eventos de esta interfaz y sus descendientes»).
- **En contra:** el catálogo es una copia manual de MDN y hay que mantenerlo; los ids heredados siguen en el código mientras exista alguna instalación con el formato anterior.
- **Seguimiento:** un evento nuevo se asigna a la interfaz más específica que MDN documente bajo ella, nunca a mano en la UI (`AGENTS.md`, § One native event catalogue).

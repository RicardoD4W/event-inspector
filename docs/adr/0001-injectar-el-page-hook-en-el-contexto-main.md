---
title: "0001 — Inyectar el page hook en el contexto MAIN"
owner: TBD
sources:
  - src/background.ts
  - src/page-hook.js
  - src/features/capture/CaptureBridge.ts
verified: 82e3b07
status: current
---

# 0001. Inyectar el page hook en el contexto MAIN

> **Referencias corregidas (2026-12-28, commit 82e3b07).** Se han actualizado
> las rutas y los números de línea citados para que apunten al código actual.
> `AGENTS.md` es la guía de contribución, no el código que gobierna la
> decisión, así que se ha retirado de `sources` (su cita se conserva en el
> texto). La decisión, las alternativas consideradas y las consecuencias no se
> han modificado.

- **Status:** accepted
- **Date:** TBD (no consta en el repositorio)
- **Deciders:** TBD
- **Affects:** [captura de eventos](../features/event-capture/README.md), [contenedores](../architecture/c4-containers.md)
- **Origen de la decisión:** reconstruido a partir de `AGENTS.md` (§ Context Isolation) y del tracker `odd/tasks/structure-simplification.md` (eliminado el 2026-12-27, consultable en el historial de git); no procede de una conversación registrada.

## Contexto

Los content scripts de Chrome se ejecutan en un contexto JavaScript aislado: comparten el DOM con la página, pero **no** comparten `EventTarget.prototype` con ella. Parchear `dispatchEvent` desde el content script solo captura los eventos que dispatcha el propio content script, no los que emite la página.

Los `CustomEvent` solo se pueden observar desde el contexto de la página. Además, el contenido de la página puede ver lo que ocurre en ese contexto, así que la frontera debe reducirse a datos serializables.

## Decisión

Inyectamos `src/page-hook.js` con `chrome.scripting.executeScript({ world: "MAIN" })` y dejamos el parcheo de `dispatchEvent` exclusivamente en el contexto MAIN (`src/background.ts:21-25`). El content script nunca parchea `dispatchEvent`.

El hook no cruza referencias DOM: convierte cada nodo del camino del evento en un descriptor serializable (`tag`, `id`, `classes`, `dataTestid`, `dataTest`) y lo publica con `window.postMessage` (descriptores en `src/page-hook.js:34-51`, campos en `describeElement`, `src/page-hook.js:76-107`, publicación en `src/page-hook.js:53-63`).

## Alternativas consideradas

| Opción | Por qué no |
|---|---|
| Parchear `dispatchEvent` en el content script | Solo captura lo que dispatcha la extensión: los `CustomEvent` de la página se pierden (`AGENTS.md`, § Context Isolation) |
| Capturar los custom en el contexto MAIN sin_POSTMESSAGE, con una API de extensión | El page hook no puede usar `chrome.*`; exigiría un `runtime.connect` desde la página, ampliando la superficie de la frontera |
| Enviar selectores CSS en lugar de descriptores | Un selector puede no ser único ni resoluble; el descriptor permite decidir en el content script (`resolveTargetElement`, `src/features/capture/CaptureBridge.ts:106-123`) |

## Consecuencias

- **A favor:** los `CustomEvent` de la página se capturan de verdad, y la frontera entre contextos queda limitada a datos serializables.
- **En contra:** el page hook se ejecuta sin aislamiento; su código es visible y modificable por la página. El hook es idempotente (`window.__eventInspectorPageHook__`, `src/page-hook.js:2`) para que una reinyección no lo duplique.
- **Seguimiento:** el page hook debe reinyectarse tras una navegación; hoy la reinyección depende del siguiente clic en el icono (la marca de pestaña inyectada se borra al navegar, `src/background.ts:46-50`, y se reinyecta desde `chrome.action.onClicked`, `src/background.ts:52-63`).

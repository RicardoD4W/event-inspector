---
title: "0002 — Un solo dialecto de selectores CSS"
owner: TBD
sources:
  - AGENTS.md
  - src/infrastructure/css-selector/CssSelector.ts
  - src/infrastructure/event-capture/NativeEventCapture.ts
  - src/presentation/ui/CaptureBridge.ts
verified: 5b4c613
status: current
---

# 0002. Un solo dialecto de selectores CSS

- **Status:** accepted
- **Date:** TBD (no consta en el repositorio)
- **Deciders:** TBD
- **Affects:** [captura de eventos](../features/event-capture/README.md)
- **Origen de la decisión:** reconstruido a partir de `AGENTS.md` (§ One selector dialect); no procede de una conversación registrada.

## Contexto

Hay dos caminos de captura que necesitan identificar el elemento que originó el evento: la captura nativa, que trabaja en el content script, y la captura custom, que recibe datos del contexto MAIN. Si cada uno formatea sus selectores por su cuenta, la misma página produce textos distintos para el mismo elemento según el origen del evento, y resolver el elemento en el DOM se vuelve inconsistente.

## Decisión

Existe un único formateador, `formatSelector(descriptor)`, y es el único punto del producto que produce selectores CSS (`src/infrastructure/css-selector/CssSelector.ts:15`). La captura nativa construye el descriptor a partir del elemento y lo pasa por ese formateador (`getCssSelector`, `src/infrastructure/css-selector/CssSelector.ts:45`); la captura custom recibe descriptores del page hook y los convierte con el mismo formateador (`src/presentation/ui/CaptureBridge.ts:130-133`).

Prioridad del formato: `#id` → `[data-testid="…"]` → `[data-test="…"]` → `tag.clase1.clase2` (máximo dos clases, descartando las que contengan `event-inspector`) → `tag`.

## Alternativas consideradas

| Opción | Por qué no |
|---|---|
| Un formateador por camino de captura | Dos textos distintos para el mismo elemento; la comparación entre eventos native y custom se rompe |
| Enviar el selector desde el page hook | El page hook no puede resolver el elemento en Shadow DOM con la misma precisión que el content script; el descriptor conserva más información (`src/page-hook.js:76-107`) |

## Consecuencias

- **A favor:** los selectores de la lista y del detalle son comparables y el elemento se resuelve siempre con la misma regla (`document.querySelector(formatSelector(...))`, `src/presentation/ui/CaptureBridge.ts:113`).
- **En contra:** el dialecto es deliberadamente simple; puede no ser único en páginas con elementos repetidos, y entonces el elemento resuelto puede no ser el que originó el evento (`src/presentation/ui/CaptureBridge.ts:112-122`).
- **Seguimiento:** la exclusividad del formateador la vigila la suite unitaria (`tests/unit/selector-format.test.ts`, `tests/unit/cssSelector.test.ts`).

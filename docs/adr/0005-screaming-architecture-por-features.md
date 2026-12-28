---
title: "0005 — Screaming Architecture: carpetas por feature"
owner: TBD
sources:
  - src/composition/entry.tsx
  - src/features/**
  - src/shared/**
verified: 82e3b07
status: current
supersedes: 0004
---

# 0005. Screaming Architecture: carpetas por feature

> **Referencias verificadas y corregidas (2026-12-28, commit 82e3b07).** El
> árbol de directorios y las rutas citadas se han contrastado con el código
> actual; la única diferencia es que `src/shared/` incluye además su barril
> `src/shared/index.ts`. `AGENTS.md` es la guía de contribución, no el código
> que gobierna la decisión, así que se ha retirado de `sources` (su cita se
> conserva en el texto). La decisión, las alternativas consideradas y las
> consecuencias no se han modificado.

- **Status:** accepted
- **Date:** 2026-12-28 (v1.1.0)
- **Deciders:** TBD
- **Affects:** toda la estructura de `src/`
- **Sustituye a:** [0004](0004-capas-clean-architecture.md)

## Contexto

El código estaba organizado en capas técnicas (`domain`, `application`,
`infrastructure`, `presentation`). Esa estructura no dice qué hace el
producto: para saber que Event Inspector captura eventos y muestra un panel
hay que abrir cuatro carpetas técnicas y cruzar un diagrama de capas.

Las capas también costaban: obligaban a declarar puertos y adaptadores para
que la presentación no importara infraestructura, con una indirección que el
tamaño del proyecto no justificaba. Una decisión de arquitectura que se paga
en cada archivo nuevo tiene que ganarse el sitio.

## Decisión

El código se organiza por **feature**: cada carpeta de `src/features/` es una
capacidad del producto y lo dice en voz alta.

```
src/
├── bootstrap.ts           # Precarga de la fuente (document_start)
├── background.ts          # Service worker de la extensión
├── page-hook.js           # Hook en el contexto MAIN de la página
├── composition/           # Raíz de composición: el único sitio que conoce todas las features
│   └── entry.tsx
├── features/
│   ├── capture/           # Captura nativa y puente con el page hook
│   ├── configuration/     # Configuración persistida (chrome.storage.local)
│   ├── events/            # Catálogo de interfaces nativas y árbol de interfaces
│   ├── panel/             # El panel: lista, detalle, ajustes, estilos, iconos
│   └── selectors/         # El dialecto único de selectores CSS
└── shared/                # Código usado por dos o más features
    ├── EventRecord.ts     # Entidad del evento capturado
    ├── EventStore.ts      # Registro de eventos y flag de pausa
    └── index.ts           # Barril público del código compartido
```

Reglas:

1. **Una feature es autocontenida.** Reúne su entidad, sus reglas, su
   persistencia y su UI si la tiene. No hay carpetas técnicas dentro de una
   feature.
2. **Cada feature expone una API pública** en su `index.ts`. Ninguna feature
   importa los internos de otra: importa `../configuration`, `../selectors`,
   `../events`.
3. **`src/shared/` es para el código que usan dos o más features** y que no
   sabe nada de ninguna en concreto.
4. **La raíz de composición es el único sitio que conoce todas las
   features** (`src/composition/entry.tsx`): ahí se cablean la captura, la
   configuración y el panel, y se invocan las acciones que el panel necesita
   (`onClear`, `onPauseToggle`).

## Alternativas consideradas

| Opción | Por qué no |
|---|---|
| Mantener las capas de [0004](0004-capas-clean-architecture.md) | La estructura no describe el producto y obliga a puertos y adaptadores que aquí no aportan nada |
| Features con capas dentro (feature-sliced) | Duplica el problema de las capas dentro de cada carpeta y multiplica el número de directorios |
| `src/` plano, sin groupings | Mezcla la captura, el panel y la configuración en un mismo nivel |

## Consecuencias

- **A favor:** `src/features/` dice qué es el producto; añadir una capacidad
  es añadir una carpeta; las reglas de dependencia se leen en dos líneas.
- **A favor:** el panel deja de importar la captura y el registro de eventos
  se puede probar sin DOM.
- **En contra:** dos features que necesiten lo mismo acaban compitiendo por
  `src/shared/`, y el movimiento de un módulo a `shared/` hay que hacerlo a
  mano.
- **En contra:** `index.ts` por feature es un barril; el análisis de código
  estático avisa de ello y hay que revisarlo cuando aparecen.
- **Seguimiento:** una feature nueva se coloca en `src/features/<feature>/`
  con su `index.ts`, y todo lo que use otra feature entra por esa API.

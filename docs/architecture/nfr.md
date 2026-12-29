---
title: Requisitos no funcionales
owner: TBD
sources:
  - .github/workflows/**
  - scripts/**
  - src/**
verified: 82e3b07
status: current
---

# Requisitos no funcionales

Este proyecto no declara objetivos de servicio: no hay SLO, presupuesto de latencia ni límites de escala escritos en el código, la configuración o las specs. Los valores que sí se pueden leer del código se listan como *comportamiento actual*; el resto queda como `TBD` con la persona responsable de decidirlo.

| Área | Objetivo | Cómo se mide | Fuente | Actual |
|---|---|---|---|---|
| Disponibilidad (SLO) | TBD (owner: …) | — | — | La extensión solo está activa en las pestañas donde el usuario pulsa el icono (`src/background.ts:52`) |
| Latencia p95 | TBD (owner: …) | — | — | La captura se resuelve en el hilo de la página (`src/features/capture/NativeCapture.ts:40`) y el panel agrupa las notificaciones del registro en un solo render por frame (`src/features/panel/shared/frame.ts:8`) |
| Throughput / límite de escala | TBD (owner: …) | — | — | El registro de eventos crece sin límite en memoria (`src/shared/EventStore.ts:47-48`): la lista se virtualiza, pero no se descarta ningún evento (`src/features/panel/shared/ScrollList.tsx:38`) |
| Retención de datos | TBD (owner: …) | — | — | Los eventos capturados solo viven en memoria; la configuración persiste en `chrome.storage.local` (`src/features/configuration/ConfigStore.ts:11`) |
| Backups (RPO / RTO) | TBD (owner: …) | — | — | No aplica: no hay datos de usuario en servidor |
| Privacidad | No enviar datos fuera del navegador | — | `manifest.json:12` (permisos `activeTab`, `scripting`, `storage`) | Ninguna petición de red desde el código de la extensión; la única es el `<link>` a `fonts.googleapis.com` que `bootstrap.js` inserta en el documento de la página (`src/bootstrap.ts:10`) |

## Restricciones técnicas vigentes

| Restricción | Detalle | Fuente |
|---|---|---|
| Aislamiento de contexto | El content script no comparte prototipos con la página; el page hook debe inyectarse con `world: "MAIN"` y los eventos custom cruzan como descriptores, no como nodos del DOM | `src/background.ts:19-24`, `src/page-hook.js:53-60` |
| Sin polyfills en runtime | `process.env.NODE_ENV` se sustituye en tiempo de build (`"production"`) | `scripts/build.mjs:22` |
| Framework del panel | Preact directamente: `render` de `preact`, hooks de `preact/hooks` y `jsxImportSource: "preact"`. No hay React ni `preact/compat` en las dependencias | `src/features/panel/PanelHost.tsx:9`, `tsconfig.json:3-4`, `package.json:25-34` |
| Tamaño del bundle | Sin límite declarado | TBD (owner: …) |
| Compatibilidad de navegador | Solo Chromium con Manifest V3 y `chrome.scripting` | `manifest.json:1-26` |
| Renderizado del panel | Como máximo un render por frame: las notificaciones del registro se coalescen con `scheduleFrame` (`requestAnimationFrame` con respaldo a `setTimeout`) | `src/features/panel/shared/frame.ts:8-16`, `src/features/panel/PanelHost.tsx:34-39` |
| Virtualización de la lista | `ScrollList` renderiza solo las filas visibles cuando recibe `rowHeight`; el árbol del DOM del detalle, que tiene filas de altura variable, se renderiza entero | `src/features/panel/shared/ScrollList.tsx:38-70`, `src/features/panel/pages/EventList/EventList.tsx:53`, `src/features/panel/pages/EventDetail/EventPath.tsx:41` |
| Iconos raster | El manifiesto declara WebP (16, 32, 48 y 128 px); la Chrome Web Store exige PNG, así que `store/icon-128.png` es una exportación manual de `icons/icon128.webp` | `manifest.json:6-11,19-24`, `store/README.md:11` |
| Accesibilidad | El panel expone roles y etiquetas ARIA, declara dos regiones vivas, inyecta un anillo de foco visible y respeta `prefers-reduced-motion` | `src/features/panel/Panel.tsx:193-194,204,212`, `src/features/panel/styles/focus.ts:14-28` |
| Contraste de color | Tokens del tema (fondo, primer plano y acentos) y color de los contadores del árbol de interfaces | `src/features/panel/theme.ts:9-34`, `src/features/panel/pages/Settings/InterfaceTree.tsx:10-14` |
| Iconos decorativos | Los nueve SVG de la interfaz llevan `aria-hidden="true"`, de modo que no se anuncian | `src/features/panel/icons/*.tsx` |

> Nota (82e3b07): la documentación histórica de la arquitectura por capas ([ADR 0004](../adr/0004-capas-clean-architecture.md)) atribuye la presentación a React en `src/presentation/`. Ambas cosas están obsoletas: ese ADR está sustituido por el [ADR 0005](../adr/0005-screaming-architecture-por-features.md) y la carpeta `src/presentation/` ya no existe. El panel es Preact, como se indica arriba.

## Preguntas abiertas

- ¿Se fija un máximo de eventos en memoria para evitar que una página con muchos eventos agote la pestaña? Hoy el registro no descarta nada (`src/shared/EventStore.ts:47-49`).
- ¿Se admite Firefox? El manifiesto y el código usan `chrome.*` de forma exclusiva.
- ¿Se permite la petición a `fonts.googleapis.com` en el contexto de la página, o debe embeberse la tipografía para no hacer peticiones de red a páginas visitadas? La decisión afecta también a la política de privacidad publicada, que afirma que la extensión no hace peticiones de red (`store/privacy-policy.md`, § *Network activity*).
- ¿Se fija un presupuesto de tamaño del bundle? El paquete de publicación crece con cada icono y script, y nada lo mide.

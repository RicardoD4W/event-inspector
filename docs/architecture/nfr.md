---
title: Requisitos no funcionales
owner: TBD
sources:
  - src/**
  - scripts/**
  - .github/workflows/**
verified: 556c5e3
status: current
---

# Requisitos no funcionales

Este proyecto no declara objetivos de servicio: no hay SLO, presupuesto de latencia ni límites de escala escritos en el código, la configuración o las specs. Los valores que sí se pueden leer del código se listan como *comportamiento actual*; el resto queda como `TBD` con la persona responsable de decidirlo.

| Área | Objetivo | Cómo se mide | Fuente | Actual |
|---|---|---|---|---|
| Disponibilidad (SLO) | TBD | — | — | La extensión solo está activa en las pestañas donde el usuario pulsa el icono |
| Latencia p95 | TBD | — | — | Captura y renderizado son síncronos en el hilo de la página (`src/infrastructure/event-capture/NativeEventCapture.ts:40`) |
| Throughput / límite de escala | TBD | — | — | El registro de eventos crece sin límite en memoria (`src/infrastructure/store/StateStore.ts:47`) |
| Retención de datos | TBD | — | — | Los eventos capturados solo viven en memoria; la configuración persiste en `chrome.storage.local` |
| Backups (RPO / RTO) | TBD | — | — | No aplica: no hay datos de usuario en servidor |
| Privacidad | No enviar datos fuera del navegador | — | `manifest.json` (permisos `activeTab`, `scripting`, `storage`) | Ninguna petición de red desde la extensión, salvo la fuente de Google Fonts que precarga `bootstrap.js` (`src/bootstrap.ts:10`) |

## Restricciones técnicas vigentes

| Restricción | Detalle | Fuente |
|---|---|---|
| Aislamiento de contexto | El content script no comparte prototipos con la página; el page hook debe inyectarse con `world: "MAIN"` | `AGENTS.md` (§ Context Isolation), `src/background.ts:21-25` |
| Sin polyfills en runtime | `process.env.NODE_ENV` se sustituye en tiempo de build | `AGENTS.md`, `scripts/build.mjs:22` |
| Tamaño del bundle | Sin límite declarado | TBD |
| Compatibilidad de navegador | Solo Chromium con Manifest V3 y `chrome.scripting` | `manifest.json:1-26` |
| Iconos raster | Chrome no acepta SVG en el manifiesto: los PNG se renderizan desde `icons/icon.svg` con Chromium (Playwright), y por debajo de 48 px se simplifica el diseño | `manifest.json:6-11,19-24`, `scripts/generate-icons.mjs:18-19,21-42` |
| Accesibilidad | El panel expone roles y etiquetas ARIA, declara una región viva para los eventos, inyecta un anillo de foco visible y respeta `prefers-reduced-motion` | `src/presentation/ui/Panel.tsx:171-195`, `src/presentation/ui/styles/focus.ts:14-28` |
| Contraste de color | Los tokens del tema se ajustaron para que el texto atenuado y los contadores sean legibles sobre el fondo del panel | `src/presentation/ui/theme.ts:18-31`, `src/presentation/ui/pages/Settings/InterfaceTree.tsx:10-13` |
| Iconos decorativos | Los SVG de la interfaz llevan `aria-hidden="true"`, de modo que no se anuncian | `src/icons/*.tsx` |

## Preguntas abiertas

- ¿Se fija un máximo de eventos en memoria para evitar que una página con muchos eventos agote la pestaña? Hoy el registro no descarta nada (`src/infrastructure/store/StateStore.ts:47-49`).
- ¿Se admite Firefox? El manifiesto y el código usan `chrome.*` de forma exclusiva.
- ¿Se permite la petición a `fonts.googleapis.com` en el contexto de la página, o debe embeberse la tipografía para no hacer peticiones de red a páginas Visitadas?
- ¿Se fija un presupuesto de tamaño del bundle? El paquete de publicación crece con cada icono y script, y nada lo mide.

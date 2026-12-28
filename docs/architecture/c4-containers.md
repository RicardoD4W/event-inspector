---
title: Contenedores (C4 nivel 2)
owner: TBD
sources:
  - manifest.json
  - scripts/build.mjs
  - src/background.ts
  - src/bootstrap.ts
  - src/composition/entry.tsx
  - src/features/capture/CaptureBridge.ts
  - src/features/configuration/ConfigStore.ts
  - src/features/panel/PanelHost.tsx
  - src/page-hook.js
verified: 82e3b07
status: current
---

# Contenedores

La extensión se compone de cuatro guiones y un almacén. No hay procesos de servidor: «contenedor» es cada artefacto que Chrome carga y ejecuta en un contexto distinto.

```mermaid
flowchart LR
    user(["Usuario"])
    subgraph ext["Extensión Event Inspector (MV3)"]
        bg["background.js<br/><i>Service worker</i>"]
        cs["content-script.js<br/><i>Content script (IIFE) + panel Preact</i>"]
        ph["page-hook.js<br/><i>MAIN world</i>"]
        boot["bootstrap.js<br/><i>Preload de fuente</i>"]
    end
    store[("chrome.storage.local<br/><i>config</i>")]
    page["Página web<br/>(contexto MAIN)"]

    user -->|"Clic en el icono"| bg
    bg -->|"executeScript world: MAIN"| ph
    bg -->|"executeScript"| boot
    bg -->|"executeScript"| cs
    bg -->|"tabs.sendMessage toggle"| cs
    cs -->|"postMessage"| ph
    cs -->|"addEventListener native"| page
    ph -->|"postMessage custom"| cs
    cs <-->|"lectura/escritura"| store
```

| Contenedor | Tecnología | Responsabilidad | Código | Se despliega como |
|---|---|---|---|---|
| Service worker | TypeScript → ES module (`manifest.json:13-16`) | Escucha el clic en el icono, inyecta los guiones en la pestaña y notifica el toggle al panel | `src/background.ts` | `dist/background.js` |
| Content script | TypeScript + Preact → IIFE | Arranca el puente de captura, monta el panel y aplica el filtro de eventos habilitados | `src/composition/entry.tsx` | `dist/content-script.js` |
| Page hook | JavaScript plano, compilado a IIFE y minificado | Parchea `dispatchEvent` en el contexto MAIN y reenvía los `CustomEvent` como descriptores | `src/page-hook.js` | `dist/page-hook.js` |
| Bootstrap | TypeScript → IIFE | Precarga la tipografía JetBrains Mono antes de que arranque el panel | `src/bootstrap.ts` | `dist/bootstrap.js` |
| Almacén de configuración | API `chrome.storage.local` | Persiste `panelPosition`, `enabledEvents` y `highlightColor` | `src/features/configuration/ConfigStore.ts` | Almacenamiento del perfil de Chrome |

El detalle de lo que hace el panel (lista, detalle, ajustes) está en [Panel de inspección](../features/panel-inspector/README.md); aquí solo importa que el content script monta un root Preact en el DOM de la página (`src/features/panel/PanelHost.tsx:61-76`).

## Organización del código

El código **no** está organizado por capas: `src/presentation/` ya no existe y el ADR que describía esa estructura está sustituido por el vigente ([ADR 0005](../adr/0005-screaming-architecture-por-features.md)). La organización actual es por *feature*: cada carpeta de `src/features/` es una capacidad del producto y expone su API pública en su `index.ts`; el código que usan dos o más features vive en `src/shared/`.

```mermaid
flowchart TB
    comp["composition/entry.tsx<br/><i>raíz de composición: el único sitio<br/>que conoce todas las features</i>"]
    subgraph features["src/features/"]
        cap["capture<br/><i>nativa + puente con el page hook</i>"]
        cfg["configuration<br/><i>configuración persistida</i>"]
        evt["events<br/><i>catálogo y árbol de interfaces nativas</i>"]
        pan["panel<br/><i>lista, detalle, ajustes</i>"]
        sel["selectors<br/><i>dialecto único de selectores CSS</i>"]
    end
    shared["src/shared<br/><i>EventRecord, EventStore</i>"]

    comp --> cap
    comp --> pan
    cap --> cfg
    cap --> sel
    cap --> shared
    pan --> cfg
    pan --> evt
    pan --> shared
```

| Feature | Responsabilidad | API pública |
|---|---|---|
| `capture/` | Captura nativa con `addEventListener` y puente con el page hook para los `CustomEvent` | `src/features/capture/index.ts` |
| `configuration/` | Configuración persistida en `chrome.storage.local` y migración de la configuración heredada | `src/features/configuration/index.ts` |
| `events/` | Catálogo de interfaces nativas del DOM, árbol de interfaces y categorías heredadas (solo para migrar) | `src/features/events/index.ts` |
| `panel/` | Panel Preact: host, lista, detalle, ajustes, estilos e iconos | `src/features/panel/index.ts` |
| `selectors/` | El único formateador de selectores CSS de la extensión | `src/features/selectors/index.ts` |

Fuera de `src/features/` quedan tres guiones y el código compartido: `src/background.ts` (service worker), `src/bootstrap.ts` (precarga de fuente), `src/page-hook.js` (hook en el contexto MAIN) y `src/composition/entry.tsx`, que es la raíz de composición y cablea captura, configuración y panel.

## Iconos

Los iconos de la extensión son WebP raster estáticos, editados a mano, en cuatro medidas: `icons/icon16.webp`, `icons/icon32.webp`, `icons/icon48.webp` e `icons/icon128.webp`. El manifiesto los declara en `icons` y `action.default_icon` (`manifest.json:6-11,19-24`) y el build los copia a `dist/icons/` (`copyIcons`, `scripts/build.mjs:151-168`). No hay ningún guion que los genere: `icons/icon.svg` es un vector guardado en el repositorio que ni el manifiesto ni el build usan.

La Chrome Web Store exige PNG, así que el icono de la ficha (`store/icon-128.png`) es una exportación manual de `icons/icon128.webp` (`store/README.md:11`). Los iconos no son un contenedor en tiempo de ejecución: no ejecutan código ni cargan recursos remotos.

## Orden de arranque

1. `scripts/build.mjs` limpia los artefactos anteriores de `dist/` (los cinco ficheros y la carpeta `icons/`; `scripts/build.mjs:33-61`) y después compila en este orden: `bootstrap.js` → `content-script.js` → `background.js` → copia `manifest.json` → compila `page-hook.js` → copia `icons/` (`scripts/build.mjs:176-186`). El page hook **se compila** (IIFE minificado), no se copia tal cual.
2. El service worker responde al clic en el icono con `chrome.action.onClicked` (`src/background.ts:52`).
3. `injectScripts` inyecta primero `page-hook.js` con `world: "MAIN"` y después `bootstrap.js` + `content-script.js` en el contexto aislado (`src/background.ts:15-38`).
4. El service worker envía `{ action: 'toggle' }` al content script; si el script aún no está listo, reintenta a los 500 ms (`src/background.ts:52-73`).
5. El content script alterna la visibilidad del panel (`togglePanel`, `src/composition/entry.tsx:59`).

## Comunicación entre contenedores

| Origen | Destino | Mecanismo | Contenido |
|---|---|---|---|
| Service worker | Content script | `chrome.tabs.sendMessage` | `{ action: 'toggle' }` (`src/background.ts:61`) |
| Page hook | Content script | `window.postMessage` | `{ type: "__EVENT_INSPECTOR_CUSTOM_EVENT__", … }` (`src/page-hook.js:53-60`) |
| Content script | Page hook | `window.postMessage` | `{ type: "__EVENT_INSPECTOR_SET_CAPTURE__", enabled }` (`src/features/capture/CaptureBridge.ts:58-63`) |
| Content script | Configuración | `chrome.storage.local` | clave `event-inspector-config` (`src/features/configuration/ConfigStore.ts:11`) |
| Configuración | Content script | `chrome.storage.onChanged` | cambio de `enabledEvents` en otra pestaña (`src/features/configuration/ConfigStore.ts:119`) |

## Preguntas abiertas

- El conjunto de guiones inyectados por pestaña se recuerda en un `Set` en memoria del service worker (`src/background.ts:10`). Chrome descarga el service worker cuando está inactivo, y el `Set` se limpia al cerrar la pestaña o al recargarla (`src/background.ts:42-50`): tras una navegación el panel no vuelve hasta que el usuario vuelve a pulsar el icono. No hay ninguna prueba en el repositorio que cubra este ciclo de vida.
- El panel se monta como un `<div>` normal en `document.body` (`src/features/panel/PanelHost.tsx:61-66`), no en un shadow root, de modo que puede heredar reglas CSS de la página inspeccionada. ¿Debe aislarse? TBD (owner: …).

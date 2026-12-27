---
title: Contenedores (C4 nivel 2)
owner: TBD
sources:
  - manifest.json
  - scripts/build.mjs
  - src/background.ts
  - src/presentation/entry/content-script.tsx
  - src/page-hook.js
  - src/bootstrap.ts
verified: 93016bb
status: current
---

# Contenedores

La extensión se compone de cuatro guiones y un almacén. No hay procesos de servidor: «contenedor» es cada artefacto que Chrome carga y ejecuta en un contexto distinto.

```mermaid
flowchart LR
    user(["Usuario"])
    subgraph ext["Extensión Event Inspector (MV3)"]
        bg["background.js<br/><i>Service worker</i>"]
        cs["content-script.js<br/><i>Content script (IIFE)</i>"]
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
| Service worker | TypeScript → ES module | Escucha el clic en el icono, inyecta los guiones en la pestaña y notifica el toggle al panel | `src/background.ts` | `dist/background.js` |
| Content script | TypeScript + React 19 → IIFE | Arranca el puente de captura, monta el panel y aplica el filtro de eventos habilitados | `src/presentation/entry/content-script.tsx` | `dist/content-script.js` |
| Page hook | JavaScript plano, sin transpilar | Parchea `dispatchEvent` en el contexto MAIN y reenvía los `CustomEvent` como descriptores | `src/page-hook.js` | `dist/page-hook.js` |
| Bootstrap | TypeScript → IIFE | Precarga la tipografía JetBrains Mono antes de que arranque el panel | `src/bootstrap.ts` | `dist/bootstrap.js` |
| Almacén de configuración | API `chrome.storage.local` | Persiste `panelPosition`, `enabledEvents` y `highlightColor` | `src/infrastructure/store/ConfigStore.ts` | Almacenamiento del perfil de Chrome |

## Iconos

Los iconos de la extensión (`icons/`) son PNG raster estáticos generados desde un maestro vectorial (`icons/icon.svg`, `scripts/generate-icons.mjs`). El manifiesto los declara en `icons` y `action.default_icon` (`manifest.json:6-11,19-24`) y el build los copia a `dist/icons/` (`scripts/build.mjs:146-154`). No son un contenedor en tiempo de ejecución: no ejecutan código ni cargan recursos remotos.

## Orden de arranque

1. `scripts/build.mjs` compila en este orden: `bootstrap.js` → `content-script.js` → `background.js`, y después copia `manifest.json`, `page-hook.js` y la carpeta `icons/` a `dist/` (`scripts/build.mjs:158-168`; `copyIcons`, `scripts/build.mjs:146-154`). Antes limpia los artefactos anteriores, incluida la carpeta `icons/` (`scripts/build.mjs:48-61`).
2. El service worker responde al clic en el icono con `chrome.action.onClicked` (`src/background.ts:52`).
3. `injectScripts` inyecta primero `page-hook.js` con `world: "MAIN"` y después `bootstrap.js` + `content-script.js` en el contexto aislado (`src/background.ts:21-32`).
4. El service worker envía `{ action: 'toggle' }` al content script; si el script aún no está listo, reintenta a los 500 ms (`src/background.ts:61-71`).
5. El content script alterna la visibilidad del panel (`togglePanel`, `src/presentation/entry/content-script.tsx:48`).

## Comunicación entre contenedores

| Origen | Destino | Mecanismo | Contenido |
|---|---|---|---|
| Service worker | Content script | `chrome.tabs.sendMessage` | `{ action: 'toggle' }` (`src/background.ts:61`) |
| Page hook | Content script | `window.postMessage` | `{ type: "__EVENT_INSPECTOR_CUSTOM_EVENT__", … }` (`src/page-hook.js:53`) |
| Content script | Page hook | `window.postMessage` | `{ type: "__EVENT_INSPECTOR_SET_CAPTURE__", enabled }` (`src/presentation/ui/CaptureBridge.ts:58`) |
| Content script | Configuración | `chrome.storage.local` | clave `event-inspector-config` (`src/infrastructure/store/ConfigStore.ts:11`) |
| Configuración | Content script | `chrome.storage.onChanged` | cambio de `enabledEvents` en otra pestaña (`src/infrastructure/store/ConfigStore.ts:119`) |

## Preguntas abiertas

- El conjunto de guiones inyectados por pestaña se recuerda en un `Set` en memoria del service worker (`src/background.ts:10`). Chrome descarga el service worker cuando está inactivo, con lo que ese registro se pierde y la reinyección depende de que la página siga cargando. No hay ninguna prueba en el repositorio que cubra este ciclo de vida.

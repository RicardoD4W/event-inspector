---
title: Modelo de amenazas (STRIDE)
owner: TBD
sources:
  - manifest.json
  - src/page-hook.js
  - src/background.ts
  - src/composition/entry.tsx
  - src/features/capture/CaptureBridge.ts
  - src/features/capture/NativeCapture.ts
  - src/features/configuration/ConfigStore.ts
  - src/features/panel/PanelHost.tsx
  - src/shared/EventStore.ts
verified: 82e3b07
status: current
---

# Modelo de amenazas

Fronteras de confianza (de [containers](../architecture/c4-containers.md)):

- **B1 — Página → Page hook (contexto MAIN):** el código de la página y el page hook comparten contexto y prototipos. Todo lo que ejecute la página puede ver y modificar lo que el hook hace.
- **B2 — Página → Content script (contexto aislado):** el content script comparte el DOM con la página, pero no sus prototipos ni sus variables JavaScript.
- **B3 — Extensión → Almacenamiento:** `chrome.storage.local` es accesible solo desde la extensión.
- **B4 — Página → Google Fonts (tercero):** el `<link>` que precarga la tipografía del panel lo inyecta la extensión en el DOM de la página, y la petición sale del navegador hacia `fonts.googleapis.com`.

```mermaid
flowchart LR
    page["Página inspeccionada<br/>código de la página"]
    bg["background.js<br/>service worker"]
    cs["content-script.js<br/>content script + panel"]
    ph["page-hook.js<br/>contexto MAIN"]
    store[("chrome.storage.local<br/>configuración")]
    fonts["fonts.googleapis.com<br/>tipografía"]

    bg -->|"executeScript world: MAIN"| ph
    bg -->|"executeScript: bootstrap.js + content-script.js"| cs
    ph -->|"postMessage: descriptores y detail"| cs
    cs -->|"addEventListener: eventos nativos"| page
    cs -->|"inserta un link de fuente"| page
    cs <-->|"clave event-inspector-config"| store
    page -->|"petición HTTPS"| fonts
```

| Frontera | Amenaza (STRIDE) | Ejemplo | Mitigación en el código | Hueco / acción |
|---|---|---|---|---|
| B1 | Suplantación (S) | Una página maliciosa reemplaza `window.postMessage` para inyectar eventos falsos en la lista | El page hook exige `event.source === window` en el canal que controla la pausa de la captura (`src/page-hook.js:70`) | El canal de eventos custom **no** valida `source` ni `origin`: el content script solo comprueba el `type` del mensaje (`src/features/capture/CaptureBridge.ts:149-156`), así que cualquier script de la página puede inyectar eventos falsos en el panel |
| B1 | Manipulación (T) | La página llama a `window.EventTarget.prototype.dispatchEvent` antes de que el hook se instale | El hook es idempotente (`src/page-hook.js:2-3`) y se inyecta en el clic del icono (`src/background.ts:52`) | Los eventos disparados antes de la inyección no se capturan |
| B1 | Elevación de privilegios (E) | La página lee datos de la extensión desde el contexto MAIN | El page hook solo publica descriptores y el `detail` del evento (`src/page-hook.js:53-60`); el contexto MAIN no tiene acceso a la API de la extensión, que solo existe en el contexto aislado | — |
| B1 | Denegación de servicio (D) | La página dispara miles de `CustomEvent` por segundo | El `isCapturing` del hook permite detener el envío (`src/page-hook.js:71-72`) y la pausa del registro corta también los nativos (`src/features/capture/NativeCapture.ts:41`) | El registro no tiene tope de tamaño: la memoria de la pestaña crece sin límite (`src/shared/EventStore.ts:47-49`) |
| B2 | Filtración de información (I) | El panel expone datos sensibles de la página a quien mire la pantalla | La extensión es local y no envía datos a ningún servidor; solo persiste configuración | El `detail` de los eventos custom puede contener datos sensibles y se muestra en claro en el panel |
| B2 | Filtración de información (I) | El código de la página lee el DOM del panel y con él los eventos capturados | — | El panel es un `div` normal en `document.body`, no un shadow root (`src/features/panel/PanelHost.tsx:61-66`): la página puede leer lo que el panel muestra |
| B2 | Suplantación (S) | La página simula el clic en el icono para que se inyecten guiones | La inyección requiere una acción del usuario (`chrome.action.onClicked`, `src/background.ts:52`) y `activeTab` | — |
| B2 | Manipulación (T) | La página altera el DOM bajo el panel | El panel vive en su propio contenedor (`#event-inspector-container`, `src/features/panel/PanelHost.tsx:15`) | El panel usa estilos en línea: un `CSS` hostil de la página puede alterar su apariencia |
| B3 | Manipulación (T) | Otra extensión o el usuario altera `event-inspector-config` | La configuración se normaliza al leer, con valores por defecto y migración explícita (`src/features/configuration/ConfigStore.ts:24-37`) | — |
| B3 | Repudiación (R) | No hay registro de quién cambió la configuración | `chrome.storage.onChanged` notifica a todos los contextos de la extensión (`src/features/configuration/ConfigStore.ts:119-128`) | No hay auditoría persistente: solo la última configuración |
| B4 | Filtración de información (I) | El origen de la página visitada llega a Google en la petición de la tipografía | La petición va por HTTPS y solo se hace al precargar la fuente del panel (`src/bootstrap.ts:9-13`) | La ficha de la tienda declara que la extensión no hace peticiones de red (`store/listing.md`, sección 5): hay que alinear una de las dos cosas |

S Spoofing · T Tampering · R Repudiation · I Information disclosure · D Denial of service · E Elevation of privilege.

> Cambio respecto a la versión anterior de este documento: la mitigación de la fila de suplantación en B1 era incorrecta. El filtro por `type` del content script (`src/features/capture/CaptureBridge.ts:151`) no protege el canal de eventos, y el `event.source === window` del page hook (`src/page-hook.js:70`) solo protege el canal de pausa. La fila se ha reescrito con esa distinción y el hueco pasa a ser explícito.

## Resumen de permisos

| Permiso | Riesgo que introduce | Mitigación |
|---|---|---|
| `activeTab` | Permite leer e inyectar código en la pestaña activa | Solo tras la acción explícita del usuario (`src/background.ts:52-60`) |
| `scripting` | Inyección de código con `world: "MAIN"` en la página | El código inyectado es fijo (`page-hook.js`), no proviene de la web |
| `storage` | Persistencia local de configuración | No contiene datos de la página |

Los iconos declarados en el manifiesto (`manifest.json:6-11`, `manifest.json:19-24`) son WebP estáticos del propio repositorio (`icons/`), copiados a `dist/icons/` por el build (`scripts/build.mjs:151-171`): no añaden permisos, código ejecutable ni peticiones de red.

## Preguntas abiertas

- ¿Se debe validar el `detail` de los eventos custom antes de mostrarlo en el panel?
- ¿Se debe comprobar `event.source` y `event.origin` en el canal de eventos custom (`src/features/capture/CaptureBridge.ts:149-156`)?
- ¿Se debe limitar el número de eventos almacenados para acotar el consumo de memoria (`src/shared/EventStore.ts:47-49`)?
- ¿Debe el panel aislarse en un shadow root para que la página no pueda leer su DOM? La pregunta ya está planteada en [Contenedores](../architecture/c4-containers.md).
- ¿Se revisa la petición a `fonts.googleapis.com` que hace `bootstrap.js` en el contexto de la página (`src/bootstrap.ts:10`)? Es la única petición de red del producto, y la ficha de la tienda dice que no hay ninguna.

## Enlaces

- [Clasificación de datos](data-classification.md): qué clase tiene cada dato y dónde vive.
- [Catálogo de errores](../operations/errors.md): cómo degrada el producto cada fallo.

---
title: Modelo de amenazas (STRIDE)
owner: TBD
sources:
  - manifest.json
  - src/page-hook.js
  - src/background.ts
  - src/presentation/ui/CaptureBridge.ts
  - src/infrastructure/store/ConfigStore.ts
verified: 93016bb
status: current
---

# Modelo de amenazas

Fronteras de confianza (de [containers](../architecture/c4-containers.md)):

- **B1 — Página → Page hook (contexto MAIN):** el código de la página y el page hook comparten contexto y prototipos. Todo lo que ejecute la página puede ver y modificar lo que el hook hace.
- **B2 — Página → Content script (contexto aislado):** el content script comparte el DOM con la página, pero no sus prototipos ni sus variables JavaScript.
- **B3 — Extensión → Almacenamiento:** `chrome.storage.local` es accesible solo desde la extensión.

| Frontera | Amenaza (STRIDE) | Ejemplo | Mitigación en el código | Hueco / acción |
|---|---|---|---|---|
| B1 | Suplantación (S) | Una página maliciosa replaces `window.postMessage` para inyectar eventos falsos en la lista | El content script filtra por `type` y el hook exige `event.source === window` (`src/page-hook.js:70`, `src/presentation/ui/CaptureBridge.ts:151`) | El contenido del mensaje (`detail`) no se valida: una página puede inyectar un `detail` arbitrario que el panel muestra |
| B1 | Manipulación (T) | La página llama a `window.EventTarget.prototype.dispatchEvent` antes de que el hook se instale | El hook es idempotente (`src/page-hook.js:2-3`) y se inyecta en el clic del icono | Los eventos disparados antes de la inyección no se capturan |
| B1 | Elevación de privilegios (E) | La página lee datos de la extensión desde el contexto MAIN | El page hook solo publica descriptores y el `detail` del evento (`src/page-hook.js:53-63`); no expone referencias DOM ni estado de la extensión | — |
| B1 | Denegación de servicio (D) | La página dispara miles de `CustomEvent` por segundo | El `isCapturing` del hook permite detener el envío (`src/page-hook.js:71-73`) y la pausa del registro corta también los nativos (`src/infrastructure/event-capture/NativeEventCapture.ts:41`) | El registro no tiene tope de tamaño: la memoria de la pestaña crece sin límite |
| B2 | Filtración de información (I) | El panel expone datos sensibles de la página a quien mire la pantalla | La extensión es local y no envía datos a ningún servidor; solo persiste configuración | El `detail` de los eventos custom puede contener datos sensibles y se muestra en claro en el panel |
| B2 | Suplantación (S) | La página simula el clic en el icono para que se inyecten guiones | La inyección requiere una acción del usuario (`chrome.action.onClicked`, `src/background.ts:52`) y `activeTab` | — |
| B2 | Manipulación (T) | La página altera el DOM bajo el panel | El panel vive en su propio contenedor (`#event-inspector-container`, `src/presentation/ui/PanelHost.tsx:16`) | El panel usa estilos en línea: un `CSS` hostil de la página puede alterar su apariencia |
| B3 | Manipulación (T) | Otra extensión o el usuario altera `event-inspector-config` | La configuración se normaliza al leer, con valores por defecto y migración explícita (`src/infrastructure/store/ConfigStore.ts:24-36`) | — |
| B3 | Repudiación (R) | No hay registro de quién cambió la configuración | `chrome.storage.onChanged` notifica a todos los contextos de la extensión (`src/infrastructure/store/ConfigStore.ts:119-128`) | No hay auditoría persistente: solo la última configuración |

## Resumen de permisos

| Permiso | Riesgo que introduce | Mitigación |
|---|---|---|
| `activeTab` | Permite leer e inyectar código en la pestaña activa | Solo tras la acción explícita del usuario |
| `scripting` | Inyección de código con `world: "MAIN"` en la página | El código inyectado es fijo (`page-hook.js`), no proviene de la web |
| `storage` | Persistencia local de configuración | No contiene datos de la página |

Los iconos declarados en el manifiesto (`manifest.json:6-11,19-24`) son PNG estáticos del propio repositorio (`icons/`), copiados a `dist/icons/` por el build (`scripts/build.mjs:146-154`): no añaden permisos, código ejecutable ni peticiones de red.

## Preguntas abiertas

- ¿Se debe validar el `detail` de los eventos custom antes de mostrarlo en el panel?
- ¿Se debe limitar el número de eventos almacenados para acotar el consumo de memoria?
- ¿Se revisa la petición a `fonts.googleapis.com` que hace `bootstrap.js` en el contexto de la página (`src/bootstrap.ts:10`)? Es la única petición de red del producto.

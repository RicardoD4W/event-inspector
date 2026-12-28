---
title: Clasificación de datos
owner: TBD
sources:
  - src/shared/EventRecord.ts
  - src/shared/EventStore.ts
  - src/features/configuration/ConfigStore.ts
  - src/features/capture/CaptureBridge.ts
  - src/page-hook.js
  - src/bootstrap.ts
  - manifest.json
  - store/listing.md
verified: 448f562
status: current
---

# Clasificación de datos

Clases: pública · interna · personal (PII) · restringida (credenciales, financiero, salud).

| Dato | Clase | Dónde vive | Quién puede leerlo | Cifrado en reposo / en tránsito | Retención |
|---|---|---|---|---|---|
| Eventos capturados (nombre, objetivo, marca de tiempo, camino compuesto) | interna | Memoria del content script (`globalEventStore`, `src/shared/EventStore.ts:75`), nunca se persiste | El usuario en la pantalla, en su propia pestaña | no / no aplica | Hasta que se cierra el panel (`src/composition/entry.tsx:44`) o se recarga la pestaña |
| `detail` de un `CustomEvent` | personal o restringida, según lo que la página ponga en él | Memoria del content script; se muestra en claro en la vista de detalle | El usuario en la pantalla | no / no | Igual que los eventos capturados |
| Referencia al elemento objetivo (`targetElement`) | interna | Memoria del content script (`EventRecord.targetElement`, `src/shared/EventRecord.ts:13`) | El usuario | no / no | Igual que los eventos capturados |
| Configuración: `panelPosition`, `enabledEvents`, `highlightColor` | pública | `chrome.storage.local`, clave `event-inspector-config` (`src/features/configuration/ConfigStore.ts:11`) | Cualquier contexto de la extensión; visible en la página de extensiones de Chrome | no / no | Persistente hasta que se borra la extensión |
| Identificadores de evento (`evt_<ts>_<rand>`) | interna | Memoria | El usuario | no / no | Junto con los eventos (`src/shared/EventRecord.ts:30-32`) |
| Código de la página inspeccionada | externa | En la página, no en la extensión | El navegador | — | — |
| Origen de la página visitada (esquema, host y puerto) | externa | En la petición de la tipografía que sale del navegador | Google (dueño de `fonts.googleapis.com`) | no / sí (HTTPS) | La petición la hace la página; la extensión no guarda nada de ella |

Sobre la clase «pública» de la configuración: en el sentido de que **no contiene datos personales ni sensibles**, solo preferencias del usuario (qué eventos capturar, el color de resaltado y la posición del panel). No se transmite a ningún sitio.

## Notas

- La extensión **no** envía datos a ningún servidor: no hay peticiones de red desde el código de la extensión —no hay `fetch`, `XMLHttpRequest` ni `WebSocket` en `src/`— salvo la hoja de estilos de Google Fonts que precarga `bootstrap.js` (`src/bootstrap.ts:9-13`). Esa petición sí sale del navegador hacia `fonts.googleapis.com`, e identifica el origen de la página visitada ante ese tercero.
- Lo que cruza la frontera entre el contexto MAIN y el content script son descriptores serializables del elemento (`tag`, `id`, `classes`, `dataTestid`, `dataTest`), el `detail` del evento y las banderas `bubbles` y `composed` (`src/page-hook.js:53-60`, `src/page-hook.js:76-100`). Las referencias DOM no cruzan.

  > Inferred: con la política de referrer por defecto del navegador (`strict-origin-when-cross-origin`), lo que viaja en esa petición es el origen de la página (esquema, host y puerto), no la URL completa con su ruta ni sus parámetros de consulta.

- No hay credenciales ni secretos en el repositorio: `manifest.json` no declara claves y el manifiesto no incluye identidad de usuario. Tampoco hay cuentas, analítica ni telemetría: el manifiesto solo pide `activeTab`, `scripting` y `storage` (`manifest.json:12`).
- No hay tabla de retención porque nada se persiste salvo la configuración, que el usuario puede borrar desde `chrome://extensions`.

## Preguntas abiertas

- La declaración de datos de la ficha (`store/listing.md`, sección 5: «Does the item make network requests? No») y la política de privacidad (`store/privacy-policy.md`, «Network activity»: «Event Inspector makes no network requests») contradicen el preload de la tipografía de `src/bootstrap.ts:10`. ¿Se actualiza la declaración o se deja de cargar la tipografía remota? TBD (owner: …).
- El `detail` de un `CustomEvent` puede contener datos personales de la página y se muestra en claro en el panel. ¿Debe ocultarse o truncarse? TBD (owner: …).

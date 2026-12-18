---
title: Clasificación de datos
owner: TBD
sources:
  - src/domain/entities/EventRecord.ts
  - src/infrastructure/store/ConfigStore.ts
  - src/page-hook.js
verified: 035211c
status: current
---

# Clasificación de datos

Clases: pública · interna · personal (PII) · restringida (credenciales, financiero, salud).

| Dato | Clase | Dónde vive | Quién puede leerlo | Cifrado en reposo / en tránsito | Retención |
|---|---|---|---|---|---|
| Eventos capturados (nombre, objetivo, marca de tiempo) | interna | Memoria del content script (`globalEventStore`), nunca se persiste | El usuario en la pantalla, en su propia pestaña | no / no aplica | Hasta que se cierra el panel o se recarga la pestaña (`src/presentation/entry/content-script.tsx:33`) |
| `detail` de un `CustomEvent` | personal o restringida, según lo que la página ponga en él | Memoria del content script; se muestra en claro en la vista de detalle | El usuario en la pantalla | no / no | Igual que los eventos capturados |
| Referencia al elemento objetivo (`targetElement`) | interna | Memoria del content script (`EventRecord.targetElement`) | El usuario | no / no | Igual que los eventos capturados |
| Configuración: `panelPosition`, `enabledEvents`, `highlightColor` | pública | `chrome.storage.local`, clave `event-inspector-config` | Cualquier contexto de la extensión; visible en la página de extensiones de Chrome | no / no | Persistente hasta que se borra la extensión |
| Identificadores de evento (`evt_<ts>_<rand>`) | interna | Memoria | El usuario | no / no | Junto con los eventos |
| Código de la página inspeccionada | externa | En la página, no en la extensión | El navegador | — | — |

## Notas

- La extensión **no** envía datos a ningún servidor: no hay peticiones de red desde el código salvo la hoja de estilos de Google Fonts que precarga `bootstrap.js` (`src/bootstrap.ts:10`). Esa petición sí sale del navegador hacia `fonts.googleapis.com`, e identifica la URL visitada ante ese tercero.
- Lo que cruza la frontera entre el contexto MAIN y el content script son descriptores serializables del elemento (`tag`, `id`, `classes`, `dataTestid`, `dataTest`) y el `detail` del evento (`src/page-hook.js:34-63`). Las referencias DOM no cruzan.
- No hay credenciales ni secretos en el repositorio: `manifest.json` no declara claves y el manifiesto no incluye identidad de usuario.
- No hay tabla de retención porque nada se persiste salvo la configuración, que el usuario puede borrar desde `chrome://extensions`.

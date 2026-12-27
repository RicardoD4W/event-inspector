---
title: Catálogo de errores
owner: TBD
sources:
  - src/background.ts
  - src/presentation/ui/CaptureBridge.ts
  - src/infrastructure/store/ConfigStore.ts
  - src/domain/entities/LegacyEventCategories.ts
verified: 035211c
status: current
---

# Catálogo de errores

La extensión no define códigos de error: los fallos se registran en la consola del contexto donde ocurren y el producto degrada el comportamiento en lugar de mostrar un error al usuario. Esta tabla recoge los modos de fallo reales.

| Fallo | Causa | Qué ve el usuario | Reintentable | Se registra en |
|---|---|---|---|---|
| Fallo de inyección de scripts | `chrome.scripting.executeScript` rechaza la pestaña (pestaña sin permisos, URL no inyectable, pestaña eliminada) | El panel no aparece | sí: el service worker reintenta la inyección y el toggle a los 500 ms | `console.error('[Event Inspector] Failed to inject scripts:', error)` (`src/background.ts:36`) |
| Toggle perdido | El mensaje `toggle` llega antes de que el content script esté listo | El panel no aparece en el primer clic | sí: mismo reintento de 500 ms | `console.error('[Event Inspector] Failed after retry:', e)` (`src/background.ts:69`) |
| Lectura de configuración fallida | `chrome.storage.local.get` rechaza | Se capturan los eventos por defecto (`DEFAULT_CONFIG.enabledEvents`) | no | sin registrar: la captura degrada al valor por defecto (`src/presentation/ui/CaptureBridge.ts:47-49`) |
| Configuración ausente en el almacenamiento | Primera ejecución | Se escriben los valores por defecto y se resuelve la promesa de configuración | no | — (`src/infrastructure/store/ConfigStore.ts:46-52`) |
| Categoría heredada desconocida | Un id de `enabledCategories` no existe en el catálogo heredado | Ese id se ignora en silencio durante la migración | no | — (`src/domain/entities/LegacyEventCategories.ts:77`) |
| Selector no resoluble para un evento custom | `document.querySelector(formatSelector(...))` lanza o no encuentra el elemento | El evento se registra con `document.body` como objetivo | no | — (`src/presentation/ui/CaptureBridge.ts:112-122`) |
| Elemento ya desconectado al resaltar | El objetivo se desconectó entre la captura y el clic | No se muestra resaltado | no | — (`src/presentation/ui/shared/highlightTarget.ts:14`) |
| Evento dentro del iframe | El evento se dispara en un documento embebido con su propio contexto | No se captura | no | Limitación documentada en el historial de git (tracker `odd/tasks/structure-simplification.md`, L43, eliminado el 2026-12-27) |

## Notas

- Ningún fallo de captura interrumpe la página: el `dispatchEvent` parcheado devuelve siempre el resultado original (`src/page-hook.js:9`, `src/page-hook.js:66`).
- Los eventos no se persisten, así que no hay recuperación de datos tras un cierre del panel: el registro se vacía (`src/presentation/entry/content-script.tsx:33`).

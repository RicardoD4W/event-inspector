---
title: Catálogo de errores
owner: TBD
sources:
  - src/background.ts
  - src/composition/entry.tsx
  - src/features/capture/CaptureBridge.ts
  - src/features/capture/NativeCapture.ts
  - src/features/configuration/ConfigStore.ts
  - src/features/events/LegacyEventCategories.ts
  - src/features/panel/shared/highlightTarget.ts
  - src/shared/EventStore.ts
  - scripts/build.mjs
  - scripts/store/package-store-zip.mjs
  - scripts/store/capture-screenshots.mjs
  - scripts/store/capture-promo-assets.mjs
  - scripts/demo/record-demo-video.mjs
  - scripts/demo/convert-demo-gif.mjs
verified: 82e3b07
status: current
---

# Catálogo de errores

La extensión no define códigos de error: los fallos se registran en la consola del contexto donde ocurren y el producto degrada el comportamiento en lugar de mostrar un error al usuario. Esta tabla recoge los modos de fallo reales.

## En ejecución

| Fallo | Causa | Qué ve el usuario | Reintentable | Se registra en |
|---|---|---|---|---|
| Fallo de inyección de scripts | `chrome.scripting.executeScript` rechaza la pestaña (pestaña sin permisos, URL no inyectable, pestaña eliminada) | El panel no aparece | sí: el clic en el icono reintenta la inyección y el mensaje de toggle a los 500 ms (`src/background.ts:64-70`) | `console.error('[Event Inspector] Failed to inject scripts:', error)` (`src/background.ts:36`) |
| Toggle perdido | El mensaje `toggle` llega antes de que el content script esté listo | El panel no aparece en el primer clic | sí: mismo reintento de 500 ms | `console.error('[Event Inspector] Failed after retry:', e)` (`src/background.ts:69`) |
| Lectura de configuración fallida | `loadConfig()` rechaza | Se capturan los eventos por defecto (`DEFAULT_CONFIG.enabledEvents`) | no | sin registrar: la captura degrada al valor por defecto (`src/features/capture/CaptureBridge.ts:43-50`) |
| Almacenamiento no disponible o corrupto | `chrome.storage.local.get` no devuelve nada utilizable | Se capturan los eventos por defecto | no | sin registrar (`src/features/configuration/ConfigStore.ts:41-57`) |
| Configuración ausente en el almacenamiento | Primera ejecución | Se escriben los valores por defecto y se resuelve la promesa de configuración | no | — (`src/features/configuration/ConfigStore.ts:46-52`) |
| Categoría heredada desconocida | Un id de `enabledCategories` no existe en el catálogo heredado | Ese id se ignora en silencio durante la migración | no | — (`src/features/events/LegacyEventCategories.ts:136`) |
| Selector no resoluble para un evento custom | `document.querySelector(formatSelector(...))` lanza o el elemento ya no está conectado | El evento se registra con `document.body` como objetivo y el primer descriptor como selector | no | — (`src/features/capture/CaptureBridge.ts:106-120`, `src/features/capture/CaptureBridge.ts:133`) |
| Elemento ya desconectado al resaltar | El objetivo se desconectó entre la captura y el clic | No se muestra resaltado | no | — (`src/features/panel/shared/highlightTarget.ts:14`) |
| Evento dentro de un iframe | El page hook parchea `window.EventTarget.prototype` solo en el marco en el que se inyecta; un iframe tiene su propio `window` | No se captura | no | sin registrar |

Sobre la última fila: el hook se inyecta en la pestaña con `world: "MAIN"` (`src/background.ts:21-25`), y el content script escucha los mensajes en el marco que lo contiene.

> Inferred: un evento disparado por el código de un iframe no atraviesa el `dispatchEvent` parcheado del marco superior, de modo que no llega al registro. La limitación se documentó antes en el tracker `odd/tasks/structure-simplification.md` (L43), eliminado del repositorio el 27/12/2026 y consultable en el historial de git.

## En el tooling

Los guiones de build y de publicación fallan de forma explícita: escriben el motivo en la salida estándar y terminan con código de salida 1.

| Fallo | Mensaje | Dónde |
|---|---|---|
| Compilación fallida | `❌ Build failed:` | `scripts/build.mjs:188-189` |
| Icono ausente en el repositorio | `✗ missing icon: icons/<fichero>` | `scripts/build.mjs:165-166` |
| `dist/` sin construir al empaquetar | `dist/manifest.json not found. Run 'pnpm build' first.` | `scripts/store/package-store-zip.mjs:111-112` |
| Artefactos ausentes en `dist/` | `missing files in dist/: <lista>` | `scripts/store/package-store-zip.mjs:119-120` |
| Bundle ausente al capturar las fichas | `dist/content-script.js not found. Run 'pnpm build' before capturing the screenshots.` | `scripts/store/capture-screenshots.mjs:25-28` |
| Icono ausente al generar las imágenes promocionales | `icons/icon128.webp not found at <ruta>` | `scripts/store/capture-promo-assets.mjs:20-21` |
| Bundle ausente al grabar el vídeo | `dist/content-script.js not found. Run 'pnpm build' before recording the demo.` | `scripts/demo/record-demo-video.mjs:27-30` |
| MP4 ausente al convertir el GIF | `store/video/event-inspector-demo.mp4 not found. Run 'pnpm demo:video' first.` | `scripts/demo/convert-demo-gif.mjs:27-30` |
| `ffmpeg` falla al convertir el vídeo | `ffmpeg failed to convert the recording.` | `scripts/demo/record-demo-video.mjs:98-100` |
| `ffmpeg` falla al generar el GIF | `ffmpeg failed to build the GIF.` | `scripts/demo/convert-demo-gif.mjs:58-60` |
| Comprobación del bundle fallida | `FAIL <comprobación>` y `N failure(s)` | `scripts/test-bundle.mjs:760-761` |
| El bundle revienta en las pruebas | `Bundle tests crashed:` | `scripts/test-bundle.mjs:767` |

## Notas

- Ningún fallo de captura interrumpe la página: el `dispatchEvent` parcheado devuelve siempre el resultado original (`src/page-hook.js:9`, `src/page-hook.js:66`).
- Los eventos no se persisten, así que no hay recuperación de datos tras un cierre del panel: el registro se vacía (`src/composition/entry.tsx:44`).
- El registro de eventos no tiene tope de tamaño: cada captura añade un registro más (`src/shared/EventStore.ts:47-49`).

## Preguntas abiertas

- `chrome.storage.local.get` no comprueba `chrome.runtime.lastError` (`src/features/configuration/ConfigStore.ts:43`).

  > Inferred: si la lectura del almacenamiento falla, el callback recibe un resultado vacío y el código lo confunde con «primera ejecución», con lo que escribe `DEFAULT_CONFIG` encima de la configuración guardada (`src/features/configuration/ConfigStore.ts:46-52`). ¿Debe distinguirse el error de la ausencia de configuración? TBD (owner: …).

- El registro de eventos crece sin límite mientras el panel está abierto (`src/shared/EventStore.ts:47-49`). ¿Debe tener un tope configurable? TBD (owner: …).

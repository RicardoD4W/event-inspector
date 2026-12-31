---
title: Configuración
owner: TBD
sources:
  - src/features/configuration/AppConfig.ts
  - src/features/configuration/ConfigStore.ts
  - src/features/panel/Panel.tsx
  - src/features/panel/hooks/useEventSelection.ts
  - src/features/capture/CaptureBridge.ts
  - src/features/panel/shared/highlightTarget.ts
  - manifest.json
  - scripts/dev.mjs
  - scripts/build.mjs
verified: 82e3b07
status: current
---

# Configuración

La extensión no usa variables de entorno ni ficheros de configuración para ajustarse: su única configuración es un objeto JSON persistido en `chrome.storage.local` bajo la clave `event-inspector-config` (`src/features/configuration/ConfigStore.ts:11`). Las variables de entorno solo afectan al tooling de desarrollo.

## Configuración persistida

| Clave | Tipo | Por defecto | Efecto | Quién lo cambia | Secreto | Leída en |
|---|---|---|---|---|---|---|
| `panelPosition` | `{ x: number, y: number } \| null` | `null` | Posición del panel; `null` significa «usar la posición inicial calculada» (`src/features/panel/hooks/usePanelPosition.ts:122-138`) | Al cerrar el panel, que guarda la posición base —la del arrastre—, no la posición corregida de la vista abierta (`src/features/panel/Panel.tsx:112-115` → `savePanelPosition`) | no | `src/features/panel/Panel.tsx:146-156` |
| `enabledEvents` | `string[]` | `DEFAULT_ENABLED_EVENTS`: los eventos de las categorías heredadas por defecto, ordenados (`src/features/configuration/AppConfig.ts:23-25`, `src/features/events/LegacyEventCategories.ts:118-128`) | Nombres de eventos que se escuchan y se guardan | Los ajustes del panel, al marcar o desmarcar una interfaz o un evento (`src/features/panel/hooks/useEventSelection.ts:31-38` → `saveEnabledEvents`, que ordena la lista) | no | `src/features/capture/CaptureBridge.ts:43-50` (`resolveEnabledEvents`); se aplica al montar el panel (`src/composition/entry.tsx:54`) y cada vez que cambia la configuración (`src/composition/entry.tsx:82-85`) |
| `highlightColor` | `string` (color CSS) | `#D08770` (`src/features/configuration/AppConfig.ts:27`) | Color del borde del resaltado del elemento objetivo | Los ajustes del panel, al elegir color (`src/features/panel/Panel.tsx:115-118` → `saveHighlightColor`) | no | `src/features/panel/shared/highlightTarget.ts:33`, a través de `getHighlightColor` (`src/features/configuration/ConfigStore.ts:74-76`) |
| `enabledCategories` | `string[]` | ausente | Formato heredado: solo se lee para migrar a `enabledEvents`; nunca se vuelve a escribir | Nadie: solo existe en configuraciones guardadas por versiones anteriores | no | `src/features/configuration/ConfigStore.ts:24-36` |

El tipo del objeto persistido es `AppConfig` (`src/features/configuration/AppConfig.ts:17-21`) y su forma por defecto es `DEFAULT_CONFIG` (`src/features/configuration/AppConfig.ts:29-33`).

### Migración heredada

Al leer la configuración, `normalizeConfig` prefiere `enabledEvents`; si no existe y sí hay `enabledCategories`, convierte cada id de categoría a sus eventos con `legacyCategoriesToEvents` y ordena el resultado (`src/features/configuration/ConfigStore.ts:24-36`). Los ids heredados viven en `src/features/events/LegacyEventCategories.ts` y solo sirven para esta migración: un id desconocido se ignora en silencio (`src/features/events/LegacyEventCategories.ts:136`).

### Ciclo de vida en el almacenamiento

1. La primera lectura que no encuentra la clave escribe `DEFAULT_CONFIG` y lo resuelve (`src/features/configuration/ConfigStore.ts:41-57`).
2. `loadConfig()` cachea la promesa: solo hay una lectura por contexto (`src/features/configuration/ConfigStore.ts:63-69`).
3. `saveConfig()` normaliza antes de escribir, así que un valor inválido se corrige en el momento de guardarlo (`src/features/configuration/ConfigStore.ts:81-90`).
4. `chrome.storage.onChanged` notifica a todos los contextos de la extensión cuando cambia la clave (`src/features/configuration/ConfigStore.ts:119-128`); el content script lo usa para volver a aplicar el filtro de captura (`src/composition/entry.tsx:82-85`).

## Variables de entorno (tooling)

| Variable | Por defecto | Efecto | Obligatoria en | Secreto | Leída en |
|---|---|---|---|---|---|
| `PORT` | `8177` | Puerto del servidor local de demo y del bucle de desarrollo | solo desarrollo | no | `scripts/dev.mjs:52`, `scripts/verify/serve.mjs:46` |
| `PORT` | `8188` | Puerto del servidor que usa la captura de las fichas de la tienda | solo desarrollo | no | `scripts/store/capture-screenshots.mjs:19` |
| `PORT` | `8189` | Puerto del servidor que usa la grabación del vídeo del demo | solo desarrollo | no | `scripts/demo/record-demo-video.mjs:21` |
| `NODE_ENV` | `production` (definido en build) | Sustituido en tiempo de compilación; los bundles no necesitan polyfill | — | no | `scripts/build.mjs:22` |
| `CI` | ausente | Activa `forbidOnly` y un reintento en Playwright | solo CI | no | `playwright.config.ts:11-12` |

## Versión de la extensión

La versión se declara a mano en `package.json:4` y en `manifest.json:4`, los dos en `1.1.0`. El manifiesto es el que lee Chrome; el nombre del ZIP de publicación se deriva de él (`scripts/store/package-store-zip.mjs:130`). Ningún guion del repositorio lee `package.json`, de modo que nada comprueba que las dos versiones coincidan.

## Permisos del manifiesto

| Permiso | Para qué lo usa el código |
|---|---|
| `activeTab` | Permite inyectar guiones en la pestaña activa cuando el usuario pulsa el icono (`src/background.ts:52-60`) |
| `scripting` | `chrome.scripting.executeScript`, incluida la inyección del page hook con `world: "MAIN"` (`src/background.ts:21-32`) |
| `storage` | Persistir la configuración en `chrome.storage.local` (`src/features/configuration/ConfigStore.ts:43`, `:86`) |

El manifiesto publicado **no** declara `host_permissions` ni un bloque `content_scripts`: la inyección es imperativa (`manifest.json:1-26`). Las pruebas e2e añaden `host_permissions: ["<all_urls>"]` a una copia del `dist/` para poder inyectar en su fixture (`tests/e2e/extension.spec.ts:38-50`).

## Iconos

`manifest.json` declara `icons` y `action.default_icon` con rutas a WebP del propio repositorio (`manifest.json:6-11`, `manifest.json:19-24`): `icons/icon{16,32,48,128}.webp`, copiados a `dist/icons/` por el build (`scripts/build.mjs:151-171`). Los WebP son assets estáticos del repositorio, editados a mano; no hay ningún script que los genere. No son configuración ni permisos: no admiten valores distintos por entorno y no cambian el comportamiento de la extensión.

## Preguntas abiertas

- La migración heredada no tiene fecha de retirada: `enabledCategories` se seguirá leyendo mientras exista alguna configuración guardada con ese formato. ¿Cuándo se deja de soportarlo? TBD (owner: …).
- `normalizeConfig` no valida el contenido de `panelPosition` ni de `highlightColor`: un valor corrupto en el almacenamiento se escribe tal cual. ¿Debe validarse al normalizar? TBD (owner: …).

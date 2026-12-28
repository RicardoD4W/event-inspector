---
title: Configuración
owner: TBD
sources:
  - src/features/configuration/AppConfig.ts
  - src/features/configuration/ConfigStore.ts
  - manifest.json
  - scripts/dev.mjs
  - scripts/build.mjs
verified: 93016bb
status: current
---

# Configuración

La extensión no usa variables de entorno para configurarse. Su configuración es un objeto JSON persistido en `chrome.storage.local` bajo la clave `event-inspector-config` (`src/features/configuration/ConfigStore.ts:11`). Las variables de entorno solo afectan al tooling de desarrollo.

## Configuración persistida

| Clave | Tipo | Por defecto | Efecto | Secreto | Leída en |
|---|---|---|---|---|---|
| `panelPosition` | `{ x: number, y: number } \| null` | `null` | Posición del panel; `null` significa «usar la posición inicial calculada» | no | `src/features/panel/Panel.tsx:154-160` |
| `enabledEvents` | `string[]` | `DEFAULT_ENABLED_EVENTS` (derivado de las categorías heredadas por defecto) | Nombres de eventos que se escuchan y se guardan | no | `src/features/configuration/ConfigStore.ts:25`, `src/features/panel/CaptureBridge.ts:43` |
| `highlightColor` | `string` (color CSS) | `#D08770` | Color del borde del resaltado del elemento objetivo | no | `src/features/panel/shared/highlightTarget.ts:33` |
| `enabledCategories` | `string[]` | ausente | Formato heredado: solo se lee para migrar a `enabledEvents`; nunca se vuelve a escribir | no | `src/features/configuration/ConfigStore.ts:25-29` |

### Migración heredada

Al leer la configuración, `normalizeConfig` prefiere `enabledEvents`; si no existe y sí hay `enabledCategories`, convierte cada id de categoría a sus eventos con `legacyCategoriesToEvents` y ordena el resultado (`src/features/configuration/ConfigStore.ts:24-36`). Los ids heredados viven en `src/features/events/LegacyEventCategories.ts` y solo sirven para esta migración.

## Variables de entorno (tooling)

| Variable | Por defecto | Efecto | Obligatoria en | Secreto | Leída en |
|---|---|---|---|---|---|
| `PORT` | `8177` | Puerto del servidor local de demo y del bucle de desarrollo | solo desarrollo | no | `scripts/dev.mjs:52`, `scripts/verify/serve.mjs:46` |
| `NODE_ENV` | `production` (definido en build) | Sustituido en tiempo de compilación; los bundles no necesitan polyfill | — | no | `scripts/build.mjs:22` |
| `CI` | ausente | Activa `forbidOnly` y un reintento en Playwright | solo CI | no | `playwright.config.ts:12-13` |

## Permisos del manifiesto

| Permiso | Para qué lo usa el código |
|---|---|
| `activeTab` | Permite inyectar scripts en la pestaña activa cuando el usuario pulsa el icono (`src/background.ts:21-32`) |
| `scripting` | `chrome.scripting.executeScript`, incluida la inyección con `world: "MAIN"` |
| `storage` | Persistir la configuración en `chrome.storage.local` |

El manifiesto publicado **no** declara `host_permissions` ni un bloque `content_scripts`: la inyección es imperativa (`manifest.json:1-26`). Las pruebas e2e añaden `host_permissions: ["<all_urls>"]` a una copia del `dist/` para poder inyectar en su fixture (`tests/e2e/extension.spec.ts:41-55`).

## Iconos

`manifest.json` declara `icons` y `action.default_icon` con rutas a PNG del propio repositorio (`manifest.json:6-11,19-24`): `icons/icon{16,32,48,128}.png`, copiados a `dist/icons/` por el build (`scripts/build.mjs:146-154`). El maestro es `icons/icon.svg` y los PNG se regeneran con `pnpm icons` (`package.json:15`, `scripts/generate-icons.mjs`). No son configuración ni permisos: no admiten valores distintos por entorno y no cambian el comportamiento de la extensión.

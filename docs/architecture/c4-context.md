---
title: Contexto del sistema (C4 nivel 1)
owner: TBD
sources:
  - manifest.json
  - src/background.ts
  - src/bootstrap.ts
  - src/composition/entry.tsx
  - src/features/configuration/ConfigStore.ts
  - src/page-hook.js
verified: 82e3b07
status: current
---

# Contexto del sistema

Event Inspector es una extensión de Chrome (Manifest V3) que captura los eventos que se disparan en una página y los muestra en un panel superpuesto, en tiempo real. La activa el usuario pulsando el icono de la extensión en la barra del navegador; el resultado son dos salidas: la lista de eventos capturados y el resaltado del elemento que originó cada evento.

No hay servidor, base de datos, cuenta de usuario ni API: todo ocurre en el navegador del usuario y el único estado persistente es la configuración en `chrome.storage.local` (`src/features/configuration/ConfigStore.ts:11`).

La única dependencia externa en tiempo de ejecución es la tipografía: `bootstrap.js` inserta un `<link>` a Google Fonts en el documento de la página (`src/bootstrap.ts:10`), de modo que la página visitada hace una petición a `fonts.googleapis.com`. No hay ninguna otra petición de red en el código de la extensión: no hay `fetch`, `XMLHttpRequest` ni `WebSocket` en `src/`.

```mermaid
flowchart LR
    user(["Desarrollador / QA<br/>Usa la extensión en su navegador"])
    system["<b>Event Inspector</b><br/>Captura eventos del DOM y los muestra en un panel"]
    page["Página web inspeccionada<br/>(externa, código de terceros)"]
    storage[("chrome.storage.local<br/>(datos de la extensión)")]
    fonts["Google Fonts<br/>(externo)"]

    user -->|"Pulsa el icono de la extensión"| system
    system -->|"Inyecta scripts y escucha eventos"| page
    system -->|"Guarda configuración (posición, eventos, color)"| storage
    page -->|"Pide la tipografía del panel"| fonts
```

| Actor o sistema | Papel | Integración | Titularidad |
|---|---|---|---|
| Desarrollador / QA | Activa la extensión e interactúa con la página | Interfaz de la extensión (action del navegador) | — |
| Página web inspeccionada | Emite los eventos y contiene los elementos objetivo | DOM y JavaScript de la página; el content script y el page hook se inyectan en ella | Externa (terceros) |
| `chrome.storage.local` | Persiste la configuración de la extensión | API de extensión, clave `event-inspector-config` | Equipo de la extensión |
| Google Fonts | Aloja la tipografía JetBrains Mono que usa el panel | Petición HTTPS desde el documento de la página (`src/bootstrap.ts:10`) | Externa (Google) |

## Límites de confianza

Dos fronteras delimitan el sistema:

- **Página → extensión**: el page hook corre en el contexto MAIN de la página, sin aislamiento; el código de la página puede influir en lo que el hook observa. Lo que cruza la frontera son descriptores de elemento y el `detail` del evento, no referencias DOM (`src/page-hook.js:53-60`).
- **Extensión → almacenamiento**: solo se escribe la configuración; los eventos capturados viven en memoria y se pierden al cerrar el panel o recargar la pestaña.

> Inferred: la petición a `fonts.googleapis.com` la emite la página y no la extensión, porque el `<link>` se inserta en el DOM del documento (`src/bootstrap.ts:11-12`) y no en el contexto aislado de la extensión.

## Preguntas abiertas

- ¿Quién es el responsable de mantener la extensión (`owner: TBD`)? No hay ningún `owner` declarado en el repositorio.
- La publicación en la Chrome Web Store ya está preparada en el repositorio (`store/listing.md:19` declara el identificador del ítem `idpkkomaoijnoajodladlghfidmfbgfj` y `store/listing.md:115-128` el material que hay que subir), pero quién hace la carga y bajo qué cuenta sigue sin declararse.
- ¿Se permite la petición a `fonts.googleapis.com`? Está planteada en [Requisitos no funcionales](nfr.md) y es la misma decisión que choca con la política de privacidad publicada (`store/privacy-policy.md`, § *Network activity*).

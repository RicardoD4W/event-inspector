---
title: Contexto del sistema (C4 nivel 1)
owner: TBD
sources:
  - manifest.json
  - src/background.ts
  - src/presentation/entry/content-script.tsx
  - src/page-hook.js
verified: 035211c
status: current
---

# Contexto del sistema

Event Inspector es una extensión de Chrome (Manifest V3) que captura los eventos que se disparan en una página y los muestra en un panel superpuesto, en tiempo real. La activa el usuario pulsando el icono de la extensión en la barra del navegador; el resultado son dos salidas: la lista de eventos capturados y el resaltado del elemento que originó cada evento.

No hay servidor, base de datos, cuenta de usuario ni API: todo ocurre en el navegador del usuario y el único estado persistente es la configuración en `chrome.storage.local` (`src/infrastructure/store/ConfigStore.ts:11`).

```mermaid
flowchart LR
    user(["Desarrollador / QA<br/>Usa la extensión en su navegador"])
    system["<b>Event Inspector</b><br/>Captura eventos del DOM y los muestra en un panel"]
    page["Página web inspeccionada<br/>(externa, código de terceros)"]
    storage[("chrome.storage.local<br/>(datos de la extensión)")]

    user -->|"Pulsa el icono de la extensión"| system
    system -->|"Inyecta scripts y escucha eventos"| page
    system -->|"Guarda configuración (posición, eventos, color)"| storage
```

| Actor o sistema | Papel | Integración | Titularidad |
|---|---|---|---|
| Desarrollador / QA | Activa la extensión e interactúa con la página | Interfaz de la extensión (action del navegador) | — |
| Página web inspeccionada | Emite los eventos y contiene los elementos objetivo | DOM y JavaScript de la página; el content script y el page hook se inyectan en ella | Externa (terceros) |
| `chrome.storage.local` | Persiste la configuración de la extensión | API de extensión, clave `event-inspector-config` | Equipo de la extensión |

## Límites de confianza

Dos fronteras delimitan el sistema:

- **Página → extensión**: el page hook corre en el contexto MAIN de la página, sin aislamiento; el código de la página puede influence lo que el hook observa. Lo que cruza la frontera son descriptores de elemento y el `detail` del evento, no referencias DOM.
- **Extensión → almacenamiento**: solo se escribe la configuración; los eventos capturados viven en memoria y se pierden al cerrar el panel o recargar la pestaña.

## Preguntas abiertas

- ¿Quién es el responsable de mantener la extensión (`owner: TBD`)? No hay ningún `owner` declarado en el repositorio.
- ¿Se publica la extensión en la Chrome Web Store o se distribuye solo como extension desenpaquetada? El repositorio no contiene configuración de publicación.

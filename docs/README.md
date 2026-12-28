# Event Inspector — documentación

Extensión de Chrome (Manifest V3) que captura los eventos que dispara una página y los muestra en un panel superpuesto, en tiempo real. Captura eventos nativos del DOM y `CustomEvent` disparados por la página, y permite ver el detalle de cada evento y resaltar el elemento que lo originó.

No hay servidor, base de datos, cuentas ni API: todo se ejecuta en el navegador del usuario.

## Empezar aquí

- [Ejecutarlo localmente](operations/local-setup.md)
- [Glosario](glossary.md)
- [Contexto del sistema (C4 nivel 1)](architecture/c4-context.md) → [Contenedores (C4 nivel 2)](architecture/c4-containers.md)
- [Modelo de datos y ciclo de vida de la captura](features/event-capture/README.md)

## Arquitectura

| Documento | Qué contiene |
|---|---|
| [Contexto del sistema](architecture/c4-context.md) | Qué hace la extensión, para quién y qué sistemas externos toca |
| [Contenedores](architecture/c4-containers.md) | Los cuatro guiones de la extensión y cómo se comunican |
| [Despliegue](architecture/deployment.md) | Entornos, orden de build, carga en Chrome, CI y empaquetado para la Chrome Web Store |
| [Requisitos no funcionales](architecture/nfr.md) | Restricciones vigentes y objetivos aún sin decidir |

## Funcionalidades

| Funcionalidad | Qué hace |
|---|---|
| [Captura de eventos](features/event-capture/README.md) | Convierte eventos del DOM y `CustomEvent` en registros del panel ([datos](features/event-capture/data.md) · [estados](features/event-capture/states.md) · [flujos](features/event-capture/flows.md)) |
| [Selección de eventos](features/settings-selection/README.md) | Ajustes: qué eventos se capturan, agrupados por interfaz nativa del DOM ([datos](features/settings-selection/data.md) · [flujos](features/settings-selection/flows.md)) |
| [Registro de CustomEvents](features/custom-event-registry/README.md) | Captura los `CustomEvent` que dispara la página y los registra en el grupo «Custom» del panel ([datos](features/custom-event-registry/data.md) · [estados](features/custom-event-registry/states.md) · [flujos](features/custom-event-registry/flows.md)) |
| [Panel de inspección](features/panel-inspector/README.md) | Lista de eventos, detalle, navegación y resaltado del objetivo ([estados](features/panel-inspector/states.md) · [flujos](features/panel-inspector/flows.md)) |

## Decisiones

| ADR | Estado | Decisión |
|---|---|---|
| [0001](adr/0001-injectar-el-page-hook-en-el-contexto-main.md) | accepted | Inyectar el page hook en el contexto MAIN para ver los `CustomEvent` de la página |
| [0002](adr/0002-un-solo-dialecto-de-selectores-css.md) | accepted | Un único formateador de selectores CSS para toda la captura |
| [0003](adr/0003-taxonomia-por-interfaces-nativas.md) | accepted | Agrupar los eventos nativos por interfaz del DOM en lugar de por categoría funcional |
| [0004](adr/0004-capas-clean-architecture.md) | superseded por la 0005 | Capas Clean Architecture con dependencias hacia dentro |
| [0005](adr/0005-screaming-architecture-por-features.md) | accepted | Organizar el código por feature en lugar de por capa |

## Operaciones y seguridad

[Despliegue y reversión](operations/deploy-and-rollback.md) · [Configuración](operations/config.md) · [Catálogo de errores](operations/errors.md) · [Modelo de amenazas](security/threat-model.md) · [Clasificación de datos](security/data-classification.md) · [NFR](architecture/nfr.md)

## Qué no existe (y por tanto no se documenta)

| Documento previsto | Por qué no está |
|---|---|
| `api/` | No hay API ni servidor: la extensión no expone contratos |
| `security/auth.md` | No hay autenticación, usuarios ni roles |
| `operations/runbooks/` | No hay servicio que operar en producción; los modos de fallo están en el [catálogo de errores](operations/errors.md) |
| `architecture/c4-containers.md` ampliado a microservicios | Hay un solo despliegue: el paquete `dist/` de la extensión |

## Mantenerlo al día

Cada documento indica el código que describe (`sources`) y el commit en el que se comprobó por última vez (`verified`). Con `/skill:architecture-docs check` se ve qué ha cambiado desde entonces, y con `/skill:architecture-docs update` se actualiza.

Los trackers de cambio (`odd/tasks/`) se eliminaron el 27/12/2026 y la especificación de producto y el registro de verificación (`SPECS/`) el 18/12/2026. Ambos siguen consultables en el historial de git.

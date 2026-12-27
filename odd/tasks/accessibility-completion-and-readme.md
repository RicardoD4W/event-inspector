# Feature: Accesibilidad completa del panel y README con vídeo y caso práctico (event-inspector)

Cierre de los huecos de accesibilidad que quedaron fuera de la unidad anterior
y reconstrucción del `README.md` alrededor de un vídeo y un caso práctico, sin
explicar qué tecnologías usa el proyecto.

## Specs

- S1: «arregla la accesibilidad y mejora el readme.md con algun video o caso
  practico del event insèctor, no expliques que tecnologias lleva»
- S2: los botones de icono del panel (limpiar, minimizar, ajustes, cerrar) solo
  declaran `title`, sin nombre accesible; el conmutador de captura no declara
  su estado; el resumen del evento en la vista de detalle emula un botón con
  `div role="button"` y `onKeyDown` manual; el arrastre del panel solo funciona
  con ratón; la lista de eventos no expone semántica de lista.
- S3: el panel debe poder moverse con el teclado y anunciar el movimiento, con
  el mismo lenguaje que el resto de la interfaz (en inglés).
- S4: el `README.md` debe enseñar el producto en acción (vídeo y/o capturas) y
  un caso práctico reproducible, sin una sección que explique el stack
  tecnológico.
- S5: el vídeo debe generarse de forma reproducible desde el panel real
  (`dist/`), no ser un fichero hecho a mano.
- S6: el proyecto sigue con pnpm y `pnpm typecheck`, `pnpm test` y
  `pnpm test:e2e` siguen en verde.
- S7: la skill `accessibility` del proyecto (WCAG 2.2) se usa como criterio de
  auditoría del panel: todo lo que_find que incumple se corrige y se fija con
  un test.

## Tasks

| ID | Specs | Tarea | Ruta | Commit |
| --- | --- | --- | --- | --- |
| T1 | S2 | Nombres accesibles en los botones de icono del panel y estado del conmutador de captura | inline | `bfaaa7e` |
| T2 | S2, S3 | Movimiento del panel con teclado desde la cabecera, con anuncio en una región de estado | inline | `bfaaa7e` |
| T3 | S2 | El resumen del evento de la vista de detalle pasa a ser un `<button>` nativo | inline | `bfaaa7e` |
| T4 | S2 | Semántica de lista en la lista de eventos | inline | `bfaaa7e` |
| T5 | S5 | Grabación reproducible del vídeo del panel (Playwright + `ffmpeg`) | inline | `a162cb8` |
| T6 | S4 | `README.md` con vídeo, capturas y caso práctico, sin explicación del stack | inline | `a162cb8` |
| T7 | S6 | Verificación: `pnpm typecheck`, `pnpm test`, `pnpm test:e2e` | inline | registro en este commit |
| T8 | S7 | Auditoría WCAG 2.2 con la skill `accessibility` del proyecto: contraste, tamaño de objetivo, movimiento reducido, iconos decorativos, reflujo y región con nombre | inline | pendiente |

## Log

- L1 (petición original, verbatim): «arregla la accesibilidad y mejora el
  readme.md con algun video o caso practico del event insèctor, no expliques que
  tecnologias lleva»
- L2 (contexto): la unidad anterior (`odd/tasks/accessibility-and-store-listing.md`)
  dejó el anillo `:focus-visible` y la región viva, y dejó fuera de alcance
  estos mismos huecos.
- L3 (decisión): el movimiento con teclado se resuelve sobre la cabecera
  existente, sin añadir botones nuevos: añadir un botón al header rompería los
  selectores por índice de `demo/inspector-scenario.html` y de los tests e2e.
- L4 (decisión): el vídeo se graba con Playwright (`recordVideo`) sobre la
  página de captura y se convierte a MP4 con `ffmpeg`, porque GitHub no
  reproduce `webm` en las etiquetas `<video>` de los README.
- L5 (decisión): el `README.md` deja de listar tecnologías (badges y sección
  "Tech Stack") y pasa a enseñar el producto: vídeo, capturas y un caso
  práctico reproducible sobre la página de demo.
- L6 (riesgo): tocar el header o la lista puede romper selectores por índice
  o por rol en los tests existentes; se comprueba con la suite completa.
- L7 (decisión): la cabecera no añade un botón nuevo; el título del panel es
  un `<button>` real que mueve el panel con las flechas, con nombre accesible
  «… panel header. Use the arrow keys to move the panel.». Añadir un botón al
  header habría roto los selectores por índice de `demo/inspector-scenario.html`.
- L8 (hallazgo): el movimiento con teclado se anunciaba en una región viva que
  no tenía rol; ahora es `role="status"`, distinto de la región que anuncia
  los eventos capturados.
- L9 (hallazgo): `ScrollList` se usa para la lista de eventos y para el árbol
  del camino del DOM; el rol `list`/`listitem` sirve en los dos casos.
- L10 (cambio de test): el test «activated with the keyboard» del resumen del
  detalle pasó a `fireEvent.click` + aserción de `<button>` nativo: con un
  botón real, la activación por teclado es un clic del navegador y jsdom no
  sintetiza ese clic a partir de `keyDown`.
- L11 (ejecución): el vídeo se graba con `recordVideo` de Playwright sobre la
  página de captura y se convierte a MP4 (h264, yuv420p, faststart) con
  `ffmpeg`: 7,56 s, 1280 × 800, 98 KB, en `docs/media/event-inspector-demo.mp4`.
- L12 (decisión): el `README.md` deja de llevar los badges de tecnología y la
  sección «Tech Stack»; mantiene la sección de la Chrome Web Store, porque
  describe el producto y no la pila.
- L13 (verificación): `pnpm typecheck` sin errores, `pnpm test` en verde
  (75/75 checks del bundle + 106 tests de Vitest en 20 ficheros) y
  `pnpm test:e2e` en verde (6/6).
- L14 (auditoría WCAG 2.2, hallazgos): contraste insuficiente del texto
  atenuado (`fgDim` 4,25:1 sobre `bg` y 3,43:1 sobre `bgLight`), del naranja de
  selección parcial (4,39:1), del texto del botón de cierre (3,55:1) y de los
  bordes de los campos (2,11:1); iconos SVG decorativos sin `aria-hidden`;
  checkboxes de 16 px y 14 px por debajo del mínimo de 24 px (WCAG 2.5.8);
  ausencia de `prefers-reduced-motion`; panel sin región con nombre y posición
  inicial que se sale de la ventana en pantallas estrechas.
- L15 (decisión): el color de resaltado configurable (`DEFAULT_HIGHLIGHT_COLOR`)
  no se toca; para el texto naranja se añade `accentOrangeSoft` (#E09E88), que
  sí llega a 4,51:1 sobre `bgLight`.
- L16 (decisión): `fgDim` pasa a #A8B4BF (4,77:1 sobre `bgLight`), el rojo de
  cierre a #A84F58 (4,64:1 con el texto) y los bordes de campo usan
  `borderLight` (#78829A), que alcanza 3,25:1.
- L17 (ejecución): el contraste queda fijado con
  `tests/unit/theme-contrast.test.ts`, que calcula la ratio WCAG de cada par
  de color del tema; el tamaño de objetivo, el movimiento reducido y la
  posición en ventanas estrechas tienen su propio test.

# Feature: Taxonomía de interfaces nativas (event-inspector)

Reemplazar la agrupación funcional de eventos nativos en Settings por la
clasificación nativa del DOM (la interfaz del evento según MDN), siguiendo la
cadena de herencia de las interfaces.

## Specs

- S1: «ahora quiero revisar la lista de ecvntos nativos en settings, creo que
  no estan bien agrupados, quiero que esten agrupado por la clasificacion
  nativa que tengan (el tipo del evento), por ejemplo el evento click es del
  tipo 'MouseEvent' , documentaciopn de mdm
  'https://developer.mozilla.org/es/docs/Web/API/Event' por si no lo sabes» —
  la lista de eventos nativos de Settings se agrupa por la interfaz del DOM a
  la que pertenece cada evento.
- S2: «revisa la documentacion en js todos los eventos eredan de un objeto
  'Event', pues quiero esa clasificación. Como todos heredan de ahi solo habra
  una clasificacion grande y dentro de ella seguimos la cadena de herencia,
  por ej, si quiero capturar el evento click tendremos: Categoria desplegable
  Event > categoria desplegable UIEvent > Categoría desplegable MouseEvent >
  evento pointer con checkbox» — la agrupación es un árbol que sigue la
  cadena de herencia de las interfaces, con un nivel desplegable por interfaz
  y la casilla del evento al final.
- S3: «reemplaza la actual por la nueva categoria que mencione antes» — la
  taxonomía funcional actual (Document, Mouse Actions, Hover, Touch, Media,
  WebSocket, Worker, IndexedDB…) desaparece; no se conserva como modo
  alternativo.
- S4: la fuente de la clasificación es MDN
  («documentaciopn de mdm 'https://developer.mozilla.org/es/docs/Web/API/Event'»)
  y cada interfaz del árbol declara su interfaz padre.
- S5: cada grupo de interfaz es una fila desplegable con su casilla, que
  marca y desmarca todos los eventos de su subárbol; cada evento conserva su
  casilla propia.
- S6: la selección se persiste por nombre de evento y no por identificador de
  grupo, para que una selección parcial sobreviva a una recarga.
- S7: «quiero que tanto el evento sdeleccionado como el evento no seleccionado
  (del apartado de settings), tengan la misma identidad visual que los
  registros de evento del event inspector es decir que  lo qu e es
  actualmente esto ( [Image #1] ) se combierta en esto ( [Image #2] ) quiero
  que tengan la misma estetica que en settings copiemos visualmente comom se
  ve, el hover etc» — la fila de evento de Settings adopta la estética del
  registro del log; aclaración del humano: «quiero que se mantenga el fondo
  claro, los bordes redondeados y que cuando haces hover se vea mas claro, no
  tienes que modificar su contenido ni quitar su checkbox ni su altura o
  anchura».
- S8: «vale, ahoira los eventos tienen la misma estetica pero fijate que estan
  muy pegados entre si ( [Image #1] ) Además tmb etsaria bien que las categorias
  y subcategorias como Event o UIevent tenga el mismo corportaminento visual
  que los eventos como por ej animationcancel» — las filas se separan entre sí
  y la fila de interfaz comparte la conducta visual de la fila de evento.

- S9: «haz que haya menos sangria entre seccione» — la sangría de cada nivel
  del árbol se reduce.

- S10: «pueden tener todos el mismo margen en cada nivel de identado? es
  decir, que si el primero tiene 5px de margen (me lo estoy inventando) el
  segundo tenga 10 y asi sucesivamente» — la sangría por nivel es
  uniforme, con un salto constante.

- S11: «ahora lasangria esta perfecta, sin embargo las cajas de cada item
  noi llegan al final de la linea ... la linea roja la he puesto yo a mano,
  es para que veas que se quedan cortas por la derecha» — todas las cajas
  terminan en el mismo borde derecho.

- S12: «el boton on /off es distinto a los demás, es mas bajo, haz que sea
  igual de alto que los demas» — el botón On/Off de la cabecera tiene la misma
  altura que el resto de botones de acción.

## Tasks

| ID | Specs | Tarea | Ruta | Commit |
| --- | --- | --- | --- | --- |
| T1 | S1, S2, S4 | Catálogo de interfaces nativas en el dominio: cada interfaz con su interfaz padre y sus eventos, y constructor puro del árbol de herencia | `src/domain/entities/**` | `cf6c848` |
| T2 | S2, S3 | Retirar la taxonomía funcional: catálogo de categorías, conversiones de aplicación y valores por defecto derivados de las categorías heredadas | `src/domain/entities/EventCategories.ts`, `src/application/categories.ts`, `src/domain/entities/AppConfig.ts` | `cf6c848` |
| T3 | S2, S5 | Settings como árbol anidado de filas desplegables: interfaz > interfaz > evento, con casilla por grupo (subárbol completo), contador y sangría por nivel | `src/presentation/ui/SettingsPanel.tsx`, `src/presentation/ui/shared/CollapsibleRow.tsx`, `src/presentation/ui/styles/**` | `d327ea3` |
| T4 | S6 | Persistir la selección por nombre de evento, migrando la configuración heredada por identificadores de categoría | `src/infrastructure/store/ConfigStore.ts`, `src/domain/entities/AppConfig.ts`, `src/presentation/ui/hooks/**` | `cf6c848` |
| T5 | S1, S3 | El filtro de captura se deriva de los nombres de evento habilitados | `src/presentation/ui/CaptureBridge.ts`, `src/presentation/entry/content-script.tsx` | `d327ea3` |
| T6 | S1, S2, S5, S6 | Tests: árbol y catálogo (unit), migración y valores por defecto (unit), árbol de Settings (integración), banco del bundle con los nuevos identificadores | `tests/unit/**`, `tests/integration/**`, `scripts/test-bundle.mjs` | `cf6c848` + `d327ea3` |
| T7 | S1, S3 | Documentación: contrato de Settings en `SPECS/SPEC.md`, estado de verificación en `SPECS/VERIFICATION.md`, guía del agente y especificación heredada de Settings | `SPECS/**`, `AGENTS.md` | `91dbe89` |
| T8 | S7 | Identidad visual de la fila de evento de Settings: fondo `bgLight`, radio `6px`, nombre en monoespaciada semibold y hover más claro (`border`), conservando casilla, contenido y medidas | `src/presentation/ui/styles/components.ts`, `src/presentation/ui/pages/Settings/InterfaceTree.tsx` | `bff8095` |
| T9 | S8 | Separación entre filas y conducta visual compartida de la fila de interfaz: `4px` de separación, fondo `bgLight`, radio `6px`, etiqueta semibold y hover más claro | `src/presentation/ui/styles/components.ts`, `src/presentation/ui/pages/Settings/InterfaceTree.tsx` | `7bd005e` |
| T10 | S9 | Reducir la sangría entre niveles del árbol: base `8px` y paso `10px` | `src/presentation/ui/pages/Settings/InterfaceTree.tsx` | `2e79e32` |
| T11 | S10 | Sangría uniforme por nivel: cada nivel suma exactamente `INTERFACE_INDENT_STEP` (`10px`), con las filas de evento alineadas con las interfaces hijas de su propia interfaz | `src/presentation/ui/pages/Settings/InterfaceTree.tsx`, `src/presentation/ui/styles/components.ts` | `e9a51f5` |
| T12 | S11 | Ancho uniforme de las cajas: la sangría pasa a `margin-left` por fila y el contenido de cada interfaz se queda sin relleno lateral, para que todas las cajas terminen en el mismo borde derecho | `src/presentation/ui/pages/Settings/InterfaceTree.tsx` | `057e54c` |
| T13 | S12 | Altura uniforme de los botones de la cabecera: el botón On/Off deja de fijar su propia altura y se estira con el resto de la fila de acciones | `src/presentation/ui/styles/components.ts`, `tests/e2e/panel-ui.spec.ts` | `c727316` |

## Log

- L1 (18/12/2026): «ahora quiero revisar la lista de ecvntos nativos en
  settings, creo que no estan bien agrupados, quiero que esten agrupado por la
  clasificacion nativa que tengan (el tipo del evento), por ejemplo el evento
  click es del tipo 'MouseEvent' , documentaciopn de mdm
  'https://developer.mozilla.org/es/docs/Web/API/Event' por si no lo sabes»
- L2 (18/12/2026): respuesta del humano a la pregunta sobre el bloque de
  eventos `Event` genéricos: «revisa la documentacion en js todos los eventos
  eredan de un objeto 'Event', pues quiero esa clasificación. Como todos
  heredan de ahi solo habra una clasificacion grande y dentro de ella seguimos
  la cadena de herencia, por ej, si quiero capturar el evento click tendremos:
  Categoria desplegable Event > categoria desplegable UIEvent > Categoría
  desplegable MouseEvent > evento pointer con checkbox»
- L3 (18/12/2026): respuesta del humano sobre conservar la agrupación
  funcional como modo alternativo: «reemplaza la actual por la nueva categoria
  que mencione antes»
- L4 (18/12/2026), decisión del orquestador: el formato de configuración
  persistida cambia de identificadores de categoría a nombres de evento
  (`enabledCategories` → `enabledEvents`). Motivo: con el formato anterior,
  `eventsToCategories` solo conservaba una categoría si estaban marcados
  **todos** sus eventos, de modo que una selección parcial se perdía al
  recargar (defecto ya registrado en `SPECS/VERIFICATION.md`). La
  configuración heredada se migra una vez: cada identificador de categoría
  heredada se resuelve a sus eventos. Riesgo: punto 3 (formato de configuración)
  → verificación independiente antes de la entrega.
- L5 (18/12/2026), decisión del orquestador: el conjunto de tipos de evento
  capturables no cambia (los mismos 109 nombres); solo cambia su agrupación.
  Añadir tipos ausentes del catálogo actual (`wheel`, `compositionstart`,
  `hashchange`, `pageshow`…) es una decisión aparte.
- L6 (18/12/2026): la investigación del catálogo MDN (interfaz de cada evento
  y cadena de herencia) se delega a `gentle-ai-explore` con las páginas de
  eventos por interfaz de MDN como fuente.
- L7 (18/12/2026), evidencia: la clasificación se contrastó contra las
  páginas de evento de MDN (click, contextmenu, auxclick, dblclick, mousedown,
  submit, formdata, storage, popstate, beforeunload, deviceorientation,
  devicemotion, blocked, upgradeneeded, y los eventos de media, WebSocket,
  Worker e IndexedDB) y contra `lib.dom.d.ts` de TypeScript. El explorador
  delegado llegó a la misma tabla. Diferencia con el ejemplo del usuario
  (L1): MDN documenta hoy `click`, `contextmenu` y `auxclick` como
  `PointerEvent`, que hereda de `MouseEvent` — el ejemplo se basaba en la
  especificación anterior a 2024, en la que eran `MouseEvent`. En el árbol
  quedan igualmente bajo la rama `MouseEvent`.
- L8 (18/12/2026), evidencia de las rebanadas: `pnpm build` PASS,
  `pnpm typecheck` PASS, `pnpm test` PASS (banco del bundle 75/75 checks;
  Vitest 95 tests en 18 ficheros), `pnpm test:e2e` PASS (5 tests), y revisión
  visual en Chromium sobre la demo desplegada: el árbol se ve como
  `Event > UIEvent > MouseEvent > PointerEvent / DragEvent`, con el contador
  alineado a la derecha y `extends …` truncado con el texto completo en el
  `title`. Rebanadas: `cf6c848` (dominio, aplicación, configuración y tests
  unitarios) y `d327ea3` (presentación, filtro de captura y tests de
  integración, E2E y banco del bundle).
- L9 (18/12/2026), verificación independiente (`gentle-ai-verify`, sobre una
  copia aislada del repositorio, con mutation testing): migración de la
  configuración PASS, catálogo PASS, cadena y render PASS, filtro de captura
  PASS, calidad de los tests PARTIAL y continuidad con los comportamientos
  anteriores PARTIAL. Sin defectos de bloqueo; cinco hallazgos de calidad y
  robustez (D1-D5) que se corrigen en la rebanada siguiente: el test de
  asignación única era una tautología, el banco del bundle buscaba el título
  viejo `EVENT CATEGORIES` (comprobación vacua), una rama con el padre
  ausente se perdía en silencio, la configuración heredada no se reescribía en
  disco y los nombres guardados no se contrastaban con el catálogo.
- L10 (18/12/2026): petición de identidad visual compartida entre la fila de
  evento de Settings y el registro del log. Decisión del orquestador: se
  replica el contenedor del log (`eventStyles.eventItem`) — fondo `bgLight`,
  radio `6px`, hover `THEME.border` — y la tipografía del nombre
  (monoespaciada, peso 600, `THEME.fg`), conservando la casilla, el contenido
  y las medidas de la fila, según la aclaración del humano. El estado de
  selección queda a cargo de la casilla, que se mantiene.
- L11 (18/12/2026): segunda iteración visual. Decisión del orquestador: la fila
  de interfaz deja de codificar la selección en el fondo (antes `bgLight` con
  todo el subárbol marcado, `bgDark` con selección parcial y transparente sin
  selección) y adopta la misma conducta que la fila de evento: fondo `bgLight`
  permanente, radio `6px` y hover `THEME.border`; el estado de selección sigue
  legible en la casilla (marcada o indeterminate) y en el color del contador
  (verde, naranja o atenuado). Además, las filas se separan con `4px` de
  margen inferior, porque quedaban pegadas entre sí.

- L12 (18/12/2026): «haz que haya menos sangria entre seccione». Decisión del
  orquestador: la base de sangría pasa de `20px` a `8px` y el paso por nivel de
  `16px` a `10px` (`INTERFACE_INDENT_BASE` / `INTERFACE_INDENT_STEP`), de modo que
  los niveles del árbol se leen como 0 / 8 / 18 / 28 px sin perder la jerarquía.

- L13 (18/12/2026): «pueden tener todos el mismo margen en cada nivel de
  identado?». Decisión del orquestador: la sangría se aplica como un salto
  constante por nivel (`INTERFACE_INDENT_STEP = 10px`) en el relleno del
  contenido de cada interfaz, no como un desplazamiento acumulado: la raíz
  arranca en el margen del panel y cada nivel suma `10px` exactos. Las filas
  de evento quedan en el mismo nivel que las interfaces hijas de su propia
  interfaz. El relleno izquierdo de la cabecera de interfaz baja de `10px`
  a `8px` para que la casilla de interfaz y la casilla de evento queden
  alineadas. Medido en Chromium: 14 / 24 / 34 / 44 px.

- L14 (18/12/2026): «las cajas de cada item no llegan al final de la linea».
  Causa: `collapsibleStyles.content` aplica `padding-left`/`padding-right` del
  `2%` al contenido de cada interfaz; el relleno derecho acortaba la caja en
  cada nivel. Solución: la sangría se aplica como `margin-left` en cada fila
  (`INTERFACE_INDENT_STEP` constante, porque el desplazamiento del padre ya
  se hereda) y el contenido de cada interfaz se queda con `padding-left` y
  `padding-right` a 0. Medido en Chromium: bordes derechos 364 px en todos los
  niveles; bordes izquierdos 2 / 12 / 22 / 32 px.

- L15 (18/12/2026): «el boton on /off es distinto a los demás, es mas bajo,
  haz que sea igual de alto que los demas». Causa: `buttonStyles.btnToggle`
  fijaba `height: "26px"`, y con el estirado por defecto de la fila de
  acciones (`headerStyles.actions`) los demás botones tomaban la altura de la
  fila (30 px en la vista de lista), de modo que el On/Off quedaba 4 px más
  bajo. Solución: se elimina la altura fija y el botón se estira como los
  demás, conservando su ancho de 44 px y la etiqueta centrada. Cubierto con un
  test E2E que mide la altura de los cinco botones de la cabecera (RED con la
  altura fija, GREEN sin ella).

- L16 (cierre de la feature): la tabla de tareas queda sin ninguna fila
  pendiente: T1-T13 están cerradas y commiteadas (`cf6c848`, `d327ea3`,
  `91dbe89`, `bff8095`, `7bd005e`, `2e79e32`, `e9a51f5`, `057e54c`, `c727316`).
  La taxonomía de interfaces nativas queda vigente en `SPECS/SPEC.md` (sección
  «Taxonomía de interfaces nativas») y su verificación en
  `SPECS/VERIFICATION.md`. Comprobación final de esta feature: `pnpm build`
  PASS, `pnpm typecheck` PASS, `pnpm test` PASS (75/75 checks del banco del
  bundle, 95 tests de Vitest en 18 ficheros) y `pnpm test:e2e` PASS (6 tests,
  con la comprobación de altura uniforme de los botones de cabecera). La
  entrega sigue en rebanadas sobre la rama
  `feature/native-event-interface-taxonomy`; el cierre de la rama (push y PR)
  es una decisión del humano.


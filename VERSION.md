# Versiones

Historial de las versiones publicadas de **Event Inspector**.

## 1.1.0 — 28/12/2026

**Estado:** publicada y pública en la Chrome Web Store el 28/12/2026.
**Ficha:** <https://chromewebstore.google.com/detail/event-inspector/idpkkomaoijnoajodladlghfidmfbgfj>
(ID de la extensión: `idpkkomaoijnoajodladlghfidmfbgfj`)

**Categoría:** Developer Tools · **Manifest V3** · **Permisos:** `activeTab`,
`scripting`, `storage`.

**Paquete publicado:** `store/package/event-inspector-1.1.0.zip` (24,0 kB; el
contenido son 23,0 KiB).

**Objetivo:** reducir el peso del paquete y el coste de la captura y del
renderizado, y ordenar la arquitectura por features (Screaming Architecture,
ADR [0005](docs/adr/0005-screaming-architecture-por-features.md)), en
sustitución de las capas de Clean Architecture (ADR
[0004](docs/adr/0004-capas-clean-architecture.md), obsoleto).

### Alcance

1. **Bundle.** Línea base medida: `dist/content-script.js` = 229,7 KiB (ya
   minificado; ≈215 KiB son Preact + ReactDOM) y ZIP de tienda = 90,0 KiB.
   Objetivo: ZIP ≤ 45 KiB. Candidatos: sustituir React por `preact/compat`
   (medición de build: 61,1 KiB de `content-script.js` y 39,9 KiB de ZIP),
   retirar la dependencia `lit` (no se importa en `src/`) y podar las
   exportaciones muertas (`NativeEventCapture.clearEvents`, `getEvents`).
2. **Rendimiento.** Hoy la lista se vuelve a renderizar en cada evento
   capturado y la región viva anuncia cada captura. Objetivo: coalescer las
   notificaciones por fotograma, renderizar solo las filas visibles y espaciar
   los anuncios.
3. **Arquitectura.** Hoy la presentación importa infraestructura en seis puntos
   (`CaptureBridge.ts:10-14`, `Panel.tsx:19-21`, `PanelHost.tsx:11-12`,
   `useEventSelection.ts:7`, `highlightTarget.ts:1`, `EventPath.tsx:2`).
   Objetivo: organizar el código por features (`src/features/<feature>/` con
   su `index.ts` como API pública), dejar `src/shared/` para lo que usan dos o
   más features y una raíz de composición (`src/composition/entry.tsx`) como
   único sitio que las conoce todas. De paso, `styles/components.ts` (738
   líneas) se parte por grupos de estilos.

### Fuera de alcance

Firefox, servidor o telemetría; cambios en el formato de la configuración
persistida (`event-inspector-config`); permisos nuevos; cambios en el modelo de
captura que alteren lo que el usuario ve.

### Criterios de aceptación

- `pnpm typecheck`, `pnpm test` y `pnpm test:e2e` en verde (CI).
- ZIP de la tienda ≤ 45 KiB, medido con `pnpm package:store`.
- Ninguna feature importa los internos de otra: solo su `index.ts`.
- Documentación al día: `docs-check` sin hallazgos.

### Riesgos

- El runtime es Preact sin la capa `compat`: hay que validar el comportamiento y
  la instrumentación de pruebas (`@testing-library/preact`) sobre el bundle real.
- Varios módulos no tienen prueba (`background.ts`, `ConfigStore.ts`,
  `page-hook.js`, `Header.tsx`, `usePanelPosition.ts`, `EventPath.tsx`), así que
  un cambio ahí no está protegido por la suite.

### Correcciones detectadas al medir

Corregidas en la v1.1.0:

- `shared/eventAnnouncement.ts` tomaba `events[events.length-1]` como «último
  evento», pero el registro antepone los nuevos (`StateStore.ts:47`): el
  anuncio enseñaba el evento más antiguo. Ahora el más reciente es
  `events[0]`.
- El grupo «Custom» arrancaba colapsado (`Panel.tsx:43-44`), en contra de lo que
  dice `AGENTS.md` («Custom section is expanded by default in the panel»).
- Los scripts de captura (`scripts/store/capture-screenshots.mjs`) y de vídeo
  (`scripts/demo/record-demo-video.mjs`) pulsaban el grupo «Custom» esperando
  encontrarlo colapsado. Con el grupo ya expandido por defecto, ese clic lo
  colapsaba y las capturas de la tienda salían sin los eventos custom. Ahora
  solo se despliega el grupo «Native», que sí nace colapsado.

### Notas de implementación (T3)

- La lista de eventos está virtualizada: `ScrollList` solo renderiza las filas
  visibles cuando recibe `rowHeight`, y mide la altura real de la fila a partir
  de la primera fila renderizada. El árbol del DOM del detalle tiene filas de
  altura variable y lo sigue pintando entero.
- `PanelHost` coalesce las notificaciones del registro con `scheduleFrame()`
  (`src/features/panel/shared/frame.ts`): el panel se vuelve a renderizar como
  mucho una vez por fotograma.
- `useEventAnnouncement()` espacia los anuncios de la región viva y anuncia el
  evento más reciente de la ventana (`events[0]`, que es como el registro
  guarda los eventos).
- El bundle test (`scripts/test-bundle.mjs`) se ajustó al grupo «Custom»
  expandido por defecto: comprueba que se puede colapsar y volver a expandir.

### Plan de trabajo

El orden es deliberado: primero el runtime y el bundle, después la estructura
y las capas, y por último el rendimiento, que así se implementa dentro de la
estructura nueva y no hay que reescribirlo.

| Tarea | Alcance | Cierre | Commits |
| --- | --- | --- | --- |
| T1 | Bundle: `preact/compat` como runtime, retirada de `lit`, podado de exportaciones muertas | ZIP ≤ 45 KiB y `pnpm test` en verde | `32bb80d`, `1c16849` |
| T2 | Arquitectura: Screaming Architecture (`src/features/**`), API pública por feature, raíz de composición, división de `styles/components.ts` | Sin imports entre features que no pasen por su `index.ts` | `560b444` |
| T3 | Rendimiento: coalescencia por fotograma, solo filas visibles, anuncios espaciados | `pnpm test` y `pnpm test:e2e` en verde | `d0fe805` |
| T4 | Runtime: Preact nativo, sin React ni `preact/compat` (imports a `preact`/`preact/hooks`, `jsxImportSource: preact`, mapa de alias retirado) | `pnpm test` y `pnpm test:e2e` en verde, sin `react` en el bundle | pendiente |
| T5 | Presupuesto de render: memoización de filas, árbol de interfaces y detalle, medición de la fila solo cuando cambia el nodo, partición native/custom en una sola pasada | `pnpm test` en verde con el test de presupuesto de render | pendiente |
| T6 | Peso del paquete: iconos PNG con paleta, `page-hook.js` minificado en el build, self-check del events lab contra el artefacto construido | ZIP de la tienda ≤ 30 KiB | pendiente |
| T7 | Velocidad de la suite: `pool: "vmThreads"` en Vitest y script `test:e2e:only` | misma cobertura, suite más rápida | pendiente |

### Evidencia de las mejoras (medida)

Comparación entre `master` (base) y `feature/v1.1.0` (HEAD) con el mismo
toolchain (Node 24.21.0, pnpm 12.14.0). Para reproducir la base:
`git checkout master && pnpm install && pnpm build && pnpm package:store`.

#### Bundle y dependencias

| Métrica | Antes | Después | Mejora |
| --- | --- | --- | --- |
| `dist/content-script.js` | 235.168 B (229,7 KiB) | 59.592 B (58,2 KiB) | **−74,6 %** |
| ZIP de tienda (`pnpm package:store`) | 90,0 KiB (línea base medida) | 23.577 B (23,0 KiB) | **−74,4 %** |
| Dependencias de runtime | `react` + `react-dom` | `preact` | 1 en vez de 2, y sin React |
| `devDependencies` | 15 | 10 | −5 (`@rollup/plugin-node-resolve`, `@testing-library/dom`, `@vitejs/plugin-react`, `@types/react`, `@types/react-dom`) |

El bundle propio del panel y de la captura no se ha recortado: antes React
ocupaba ~215 KiB de los 229,7 KiB del script, así que el peso que queda
(58,2 KiB) es código propio. El ZIP sí baja por los iconos y el page hook
(T6).

#### Arquitectura

| Métrica | Antes | Después |
| --- | --- | --- |
| Organización de `src/` | `domain/ application/ infrastructure/ presentation/` (capas técnicas) | `features/ shared/ composition/` (Screaming Architecture, ADR 0005) |
| Ficheros TS/TSX en `src/` | 48 | 70 |
| Líneas TS/TSX en `src/` | 4.092 | 4.560 (+11,4 %) |
| Estilos | 1 fichero de 738 líneas | 15 módulos por grupo (866 líneas con cabeceras e imports) |
| Features con API pública | 0 | 5 (un `index.ts` por feature) |

El crecimiento de líneas es deliberado: API pública por feature, hooks de
rendimiento y cabeceras de cada módulo de estilo. Lo que desaparece es la
indirección por capas y los puertos.

#### Rendimiento (comportamiento observable, fijado en las pruebas)

| Métrica | Antes | Después | Mejora |
| --- | --- | --- | --- |
| Filas del DOM con 200 eventos capturados | 200 | 17 (ventana visible + overscan) | **−91,5 %** |
| Renderizados del panel por ráfaga de N eventos | N | ≤ 1 por fotograma | −(N−1) renderizados |
| Anuncios en la región viva por ráfaga | N | ≤ 1 por ventana de 700 ms | −(N−1) anuncios |
| Evento anunciado | el más antiguo (`events[events.length-1]`) | el más reciente (`events[0]`) | corrección |

#### Verificación

| Comprobación | Base | v1.1.0 |
| --- | --- | --- |
| `pnpm typecheck` | ✓ | ✓ |
| Banco del bundle en jsdom (`pnpm test`) | 75/75 | 76/76 |
| Vitest (unit + integration) | 128 en 21 ficheros | 135 en 23 ficheros |
| Playwright e2e | 2/6 (el resto no arrancó: el puerto 8177 da `EACCES` en esta máquina) | 6/6 con `PORT=3199` |

### Notas de implementación (T1)

- El runtime es Preact 10.29.8 con la capa `compat` como intermediario (estado
  intermedio, superado por T4), con un mapa de alias compartido entre el build
  (`scripts/build.mjs`) y el runner (`vitest.config.ts`), en
  `scripts/preact-alias.mjs`. React y ReactDOM quedan como dependencias de
  desarrollo para que `@testing-library/react` resuelva sus pares.
- Medida con el runtime nuevo: `dist/content-script.js` = 61,1 KiB y ZIP de
  tienda = 39,9 KiB (línea base: 229,7 KiB y 90,0 KiB).
- Dos diferencias de semántica entre React y Preact hubo que corregir en el
  código de la presentación, no en las pruebas:
  1. React deriva `onMouseEnter`/`onMouseLeave` de `mouseover`/`mouseout`;
     Preact escucha los eventos nativos `mouseenter`/`mouseleave`. El panel
     lee ahora el puntero con `mouseover`/`mouseout` y decide con
     `shared/hover.ts:pointerOutside` si el puntero cruzó el borde del
     elemento. El realce de foco se añadió en los mismos controles.
  2. Preact aplaza los `useEffect`; React los vacía antes de procesar el
     siguiente evento. El reinicio de expansión del árbol de interfaces
     (`InterfaceTree.tsx`) se disparaba en el montaje y, con el efecto
     aplazado, llegaba después del clic y lo desexpandía. Ahora el reinicio solo
     ocurre cuando el término de búsqueda cambia de verdad.

### Notas de implementación (T4)

- El runtime es Preact nativo, sin React y sin la capa `compat`: los hooks
  vienen de `preact/hooks`, el render de `preact` y `tsconfig.json` fija
  `jsxImportSource: preact`. Se borra `scripts/preact-alias.mjs` (el mapa de
  alias que redirigía `react` → `preact/compat`) y con él `@types/react` y
  `@types/react-dom`; el build y el runner de pruebas ya no necesitan alias.
- `PanelHost` monta el panel con `render(<PanelView />, contenedor)` de `preact`
  en lugar de `createRoot` de `react-dom/client`.
- Tipos: `CSSProperties` → `JSX.CSSProperties`, `ReactNode` → `ComponentChildren`
  y los eventos sintéticos `MouseEvent`/`KeyboardEvent` → `JSX.TargetedMouseEvent`/
  `JSX.TargetedKeyboardEvent`.
- Semántica de eventos: sin `compat`, `onChange` es el evento nativo `change`,
  que en un campo de texto solo se dispara al cerrar el campo. Los campos de
  texto (búsqueda y color) escuchan `onInput`, el evento que sí salta con cada
  pulsación. `@testing-library/preact` solo reescribe `fireEvent.change` a
  `fireEvent.input` cuando detecta `preact/compat`, así que las pruebas de
  integración disparan `fireEvent.input` para simular el tecleo.
- Medida: `dist/content-script.js` = 57,9 KiB y ZIP de tienda = 38,6 KiB (con
  `compat`: 63,5 KiB y 40,6 KiB).

### Notas de implementación (T5)

- Medición con un banco en jsdom (`tests/integration/render-budget.test.tsx`):
  con 200 eventos capturados y 50 capturas nuevas, las filas visibles se
  vuelven a formatear 17 veces por captura antes y 2,7 después, y el tiempo
  total de esas 50 capturas baja de 120,2 ms a 45,0 ms.
- La hora de cada fila (`formatTime`), su estilo y el payload del detalle
  (`formatDetail`) se memoizan: dependen del evento, no del render.
- El árbol de interfaces memoiza `collectSubtreeEvents(node)` y el recuento de
  eventos seleccionados por nodo, de modo que la vista de ajustes ya no
  recalcula el árbol entero en cada captura.
- `useVirtualWindow` mide la altura de la fila cuando el nodo medido se monta
  o cambia, no después de cada render: antes leía `offsetHeight` y
  `getComputedStyle` en cada render, lo que forzaba un reflow de la página
  forzaba un reflow de la página en cada fotograma.
- El panel parte los eventos en native/custom en una sola pasada en vez de dos
  `filter()`, y los callbacks de plegado son estables.
- El coste real no está en el store: con 1000-2000 eventos almacenados, 1000
  `addEvent` cuestan 19,0 ms en total (19 µs por captura), frente a los 0,9 ms
  por captura del render. La copia O(n) del array no llega a ser el cuello de
  botella.

### Notas de implementación (T6)

- Los iconos son **assets estáticos, editados a mano**: no hay ningún script que
  los genere (`scripts/generate-icons.mjs` y `scripts/optimize-icons.mjs` se
  retiraron) y el build copia solo los cuatro ficheros que declara el
  manifiesto, así que ningún otro fichero de `icons/` llega al paquete, y falla
  si falta alguno.
- Son WebP (`icons/icon{tamaño}.webp`): Chrome los acepta en el manifiesto y
  pesan una fracción de un PNG. El icono de la Chrome Web Store sí tiene que
  ser PNG, así que `store/icon-128.png` se exporta aparte a 128×128.
- `page-hook.js` pasa a minificarse en el build (3.022 → 1.403 B; 951 → 695 B
  comprimidos) en lugar de copiarse tal cual. El fuente sigue siendo legible.
- El bundle de la extensión ya estaba en su suelo: con el mismo toolchain,
  `target: chrome116`, `chrome131` y `esnext` dan los mismos 59.592 B, y el
  minificador no cambia un byte. El peso restante es código propio.
- El self-check de `demo/events-lab.html` cargaba `/src/page-hook.js` (el
  fuente), así que no validaba el artefacto que se publica. Ahora carga
  `/dist/page-hook.js` como las demás páginas de demo, y da 11/11 casos PASS
  con el hook minificado.
- Los scripts de captura y de vídeo pulsaban el grupo «Custom» esperando
  encontrarlo colapsado; con el grupo ya expandido por defecto, el clic lo
  colapsaba y las capturas de la tienda salían sin los eventos custom. Ahora
  solo se despliega el grupo «Native», que sí nace colapsado.

### Notas de implementación (T7)

- Vitest corre con `pool: "vmThreads"`: crea un jsdom por worker en lugar de
  uno por fichero, sin tocar el aislamiento entre ficheros (`isolate` sigue
  activo). La suite pasa de ~12,8 s a ~8,1 s de mediana, y `pnpm test` (build
  + banco del bundle + Vitest) de 27,4 s a 18,8 s. Ninguna prueba, aserción ni
  `expect` se ha tocado: siguen siendo 135 tests en 23 ficheros.
- `pnpm test:e2e:only` corre los e2e de Playwright sin reconstruir antes
  (`pnpm test:e2e` sigue construyendo, porque el CI lo necesita).

| T7 | Velocidad de la suite: `pool: "vmThreads"` en Vitest y script `test:e2e:only` | misma cobertura, suite más rápida | pendiente |
### Notas de implementación (T7)

- Vitest corre con `pool: "vmThreads"`: crea un jsdom por worker en lugar de
  uno por fichero, sin tocar el aislamiento entre ficheros (`isolate` sigue
  activo). La suite pasa de ~12,8 s a ~8,1 s de mediana, y `pnpm test` (build
  + banco del bundle + Vitest) de 27,4 s a 18,8 s. Ninguna prueba, aserción ni
  `expect` se ha tocado: siguen siendo 135 tests en 23 ficheros.
- `pnpm test:e2e:only` corre los e2e de Playwright sin reconstruir antes
  (`pnpm test:e2e` sigue construyendo, porque el CI lo necesita).

## 1.0.0 — 27/12/2026

**Estado:** publicada y pública en la Chrome Web Store el 28/12/2026.
**Ficha:** <https://chromewebstore.google.com/detail/event-inspector/idpkkomaoijnoajodladlghfidmfbgfj>
(ID de la extensión: `idpkkomaoijnoajodladlghfidmfbgfj`)

**Categoría:** Developer Tools · **Manifest V3** · **Permisos:** `activeTab`,
`scripting`, `storage`.

### Funcionalidades incluidas

- **Captura en tiempo real** de los eventos que dispara la página: los nativos del
  DOM (click, input, submit, focus, keydown, pointer…) y los `CustomEvent` que
  lanza la propia aplicación, con su payload `detail` intacto.
- **Dos grupos separados** (nativo y custom) para leerlos en paralelo y distinguir
  al instante los que vienen del navegador de los que vienen de la aplicación.
- **El objetivo, no una suposición**: cada evento muestra el elemento que lo
  disparó como selector CSS, la marca de tiempo, las propiedades del evento y el
  *event path* cuando la captura cruza una frontera de shadow DOM.
- **Salto al elemento**: al hacer clic en un evento, el panel desplaza la página
  hasta su objetivo y lo resalta, con el color configurado.
- **Ajustes que controlan de verdad**: qué eventos nativos se capturan, agrupados
  por la interfaz DOM a la que pertenecen (`Event > UIEvent > MouseEvent >
  PointerEvent`), con casilla por rama y por evento, más el color del resaltado.
- **Pausa, reanudar y limpiar** la captura sin perder lo ya capturado.
- **Teclado y lectores de pantalla**: todos los controles son alcanzables con
  Tab, muestran foco visible y los eventos capturados se anuncian.
- **Posición del panel persistente** entre sesiones (`chrome.storage.local`).
- **Privado por diseño**: sin cuenta, sin analítica, sin peticiones de red y sin
  código remoto. Los eventos capturados nunca salen de la página inspeccionada.

### Paquete publicado

| Artefacto | Fichero |
| --- | --- |
| ZIP subido al panel | `store/package/event-inspector-1.0.0.zip` |
| Icono (128 × 128) | `store/icon-128.png` |
| Capturas (1280 × 800) | `store/screenshots/01-event-list.png`, `02-event-detail.png`, `03-settings.png` |
| Small promo tile (440 × 280) | `store/promo/small-promo-tile.png` |
| Marquee promo title (1400 × 560) | `store/promo/marquee-promo-title.png` |
| Vídeo | `store/video/event-inspector-demo.mp4` (el README muestra el GIF: `store/video/event-inspector-demo.gif`) |
| Textos del formulario | `store/listing.md` |
| Política de privacidad | `store/privacy-policy.md` |

### Nota de licencia

Proyecto privado: todos los derechos reservados. Se puede leer y marcar con una
estrella, pero no se concede permiso para usar, copiar, modificar, publicar,
distribuir, monetizar ni crear obras derivadas sin autorización previa por
escrito. Ver `LICENSE`.

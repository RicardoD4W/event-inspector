# Feature: Accesibilidad del panel y ficha de Chrome Web Store (event-inspector)

Dos unidades de trabajo encadenadas: cerrar los huecos de accesibilidad del
panel (anillo de foco por teclado y región viva) y preparar el material de
publicación para la Chrome Web Store (ficha, descripción, política de
privacidad y capturas del panel real).

## Specs

- S1: «Quedaría como siguiente paso natural la ficha de la Chrome Web Store (el
  icono de 128 px ya está listo, pero faltan capturas y texto de la
  descripción) o la accesibilidad pendiente (:focus-visible y región
  aria-live).»
- S2: «lee el HANDOFF.md» — la sesión anterior cerró comiteada y pusheada
  (`6ea842e`), sin ramas abiertas y con el árbol de trabajo limpio.
- S3: todo control interactivo del panel debe mostrar un indicador de foco
  visible al navegar con teclado. Hoy no existe ninguna regla `:focus` ni
  `:focus-visible` (los estilos son objetos `CSSProperties` en línea, así que
  las pseudo-clases no pueden ir en la hoja de estilos del componente) y el
  input de búsqueda de ajustes suprime el anillo por defecto con
  `outline: "none"` (`src/presentation/ui/styles/components.ts`, `searchInput`).
- S4: el panel debe anunciar los eventos capturados a la tecnología de
  asistencia mediante una región viva (`aria-live`); hoy no existe ninguna
  región viva en el proyecto (`grep aria-live` sin resultados en `src/`).
- S5: la ficha de la Chrome Web Store debe incluir el texto de descripción
  corta y larga, la justificación de permisos y la política de privacidad,
  porque hoy no existe ningún material de publicación en el repositorio (ni
  carpeta `store/`, ni textos de ficha, ni política de privacidad).
- S6: las capturas de la ficha deben generarse de forma reproducible desde el
  panel real compilado (la página `demo/inspector-scenario.html` monta
  `dist/content-script.js`), no ser imágenes hechas a mano.
- S7: la versión del `manifest.json` (`1.0.0`) y la de `package.json`
  (`0.0.0`) deben coincidir antes de publicar.
- S8: el proyecto sigue con pnpm (`pnpm-lock.yaml` en la raíz, sin
  `package-lock.json` ni `yarn.lock`) y `pnpm build` / `pnpm test` /
  `pnpm typecheck` siguen en verde tras el cambio.

## Tasks

| ID | Specs | Tarea | Ruta | Commit |
| --- | --- | --- | --- | --- |
| T1 | S3, S4 | Anillo de foco `:focus-visible` en todo el panel (hoja de estilos inyectada y acotada al contenedor, sin suprimir el anillo por defecto) y región viva que anuncia los eventos capturados, con tests de integración | inline | `e0ceb8b` feat(a11y): add keyboard focus indicator and live region to the panel |
| T2 | S5 | Material de ficha para la Chrome Web Store: descripción corta y larga, justificación de permisos, política de privacidad | inline | `ac72f9f` feat(store): add the Chrome Web Store listing material |
| T3 | S6 | Capturas de la ficha generadas desde el panel real (script reproducible con Playwright + página de captura) | inline | `3783146` feat(store): generate the store screenshots from the real panel |
| T4 | S7, S8 | Alineación de versión (`package.json` ↔ `manifest.json`) y actualización de `AGENTS.md` / `README.md` con los comandos y artefactos nuevos | inline | `3a67648` docs: document the store listing material and the panel accessibility |
| T5 | S8 | Verificación: `pnpm typecheck`, `pnpm test` y `pnpm test:e2e` en verde | inline | registro de verificación en este commit |

## Log

- L1 (petición original, verbatim): «Quedaría como siguiente paso natural la ficha
  de la Chrome Web Store (el icono de 128 px ya está listo, pero faltan capturas
  y texto de la descripción) o la accesibilidad pendiente (:focus-visible y
  región aria-live).»
- L2 (contexto, verbatim): «lee el HANDOFF.md»
- L3 (decisión del orquestador): la accesibilidad va primero porque es código
  verificable de forma local (tests de integración) y corrige un defecto real
  —el input de búsqueda mata el anillo de foco—; la ficha de la tienda es
  material de publicación y se construye sobre el panel ya accesible.
- L4 (hallazgo): los estilos del panel son objetos `CSSProperties` en línea, de
  modo que las pseudo-clases (`:focus-visible`) no se pueden expresar en los
  componentes; hace falta una hoja de estilos inyectada, acotada al contenedor
  `#event-inspector-container` para no filtrar al documento de la página.
- L5 (hallazgo): `settingsStyles.searchInput` fija `outline: "none"`, que
  anula el anillo del navegador; hay que quitarlo para que la regla nueva
  sea visible.
- L6 (hallazgo): no hay ningún `aria-live`, `role="status"` ni `role="log"` en
  `src/`; el panel no avisa de las capturas a la tecnología de asistencia.
- L7 (hallazgo): no existe material de publicación en el repositorio: ni
  `store/`, ni textos de ficha, ni política de privacidad; `README.md` es un
  README de desarrollo con un mock-up en ASCII.
- L8 (hallazgo): `manifest.json` declara `version: "1.0.0"` y
  `package.json` declara `version: "0.0.0"`; los iconos 16/32/48/128 sí están
  completos y declarados en el manifest.
- L9 (riesgo): la hoja de estilos inyectada vive en el DOM de la página
  (contenido script); se acota por id para no afectar al estilo de la página
  visitada.
- L10 (riesgo): generar capturas exige `pnpm build` previo y un Chromium de
  Playwright; si el navegador no está instalado, el script debe fallar con un
  mensaje explícito y no simular la captura.
- L11 (ejecución): `pnpm typecheck` sin errores; `pnpm test` en verde (75/75
  checks del bundle + 100 tests de Vitest en 20 ficheros, con los 4 tests
  nuevos de accesibilidad).
- L12 (ejecución): las capturas se generan con `pnpm store:screenshots`
  (Playwright + Chromium local), 1280 × 800, sobre una página de checkout que
  monta el bundle real; la primera versión de la página de captura dejaba el
  panel solo sobre un fondo vacío y se sustituyó por una interfaz realista.
- L13 (hallazgo): el contenedor `#event-inspector-container` tiene tamaño 0, así
  que Playwright lo considera oculto; la captura espera a `state: "attached"`.
- L14 (alcance deliberado): quedan fuera de esta unidad los otros huecos de
  accesibilidad detectados —los botones del header solo tienen `title` y no
  `aria-label`, el header se arrastra solo con ratón y el resumen del detalle
  usa `div role="button"` sin `aria-pressed`— porque el encargo nombraba solo
  `:focus-visible` y la región viva.
- L15 (riesgo de entrega): la rama acumula 4 commits y ~680 líneas; el push, la
  apertura de la PR y el merge son decisiones del usuario.
- L16 (verificación): `pnpm test:e2e` en verde (6/6) con la extensión cargada
  desde `dist/` en Chromium; el estilo inyectado y la región viva no rompen los
  selectores del panel.

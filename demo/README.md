# Events Lab — demo local y mini test

## Páginas

| Página | Para qué sirve |
|---|---|
| `demo/inspector-scenario.html` | **Escenario interactivo**: el panel del inspector aparece desplegado y hay un botón por cada variante de evento. Al pulsar un botón, el evento se captura y se ve en el panel en vivo. |
| `demo/events-lab.html` | **Self-check automático**: dispara las 11 variantes y marca PASS/FAIL por caso. |

## Comandos

```bash
pnpm build   # compila la extensión a dist/
pnpm dev     # build + servidor local + rebuild automático al tocar src/
pnpm test    # build + tests del bundle compilado (jsdom)
pnpm demo    # solo el servidor local
```

Con `pnpm dev` o `pnpm demo` el servidor escucha en `http://127.0.0.1:8177`:

- escenario: `http://127.0.0.1:8177/demo/inspector-scenario.html`
- self-check: `http://127.0.0.1:8177/demo/events-lab.html`
- chequeo del bundle: `http://127.0.0.1:8177/scripts/verify/harness.html`

- **Sin extensión**: el self-check (`events-lab.html`) ejecuta él mismo
  `src/page-hook.js` en el contexto de la página y muestra el resultado; el
  escenario (`inspector-scenario.html`) monta los bundles compilados
  (`dist/page-hook.js` + `dist/content-script.js`) con una API `chrome`
  simulada.
- **Con la extensión cargada** (`chrome://extensions` → Load unpacked → `dist/`,
  click en el icono): los mismos eventos aparecen en el panel, agrupados en
  `Native` y `Custom`.

El escenario (`demo/inspector-scenario.html`) funciona sin instalar nada: monta
el bundle real (`dist/content-script.js`) con una API `chrome` simulada, despliega
el panel y permite disparar cada caso con un botón.

## Matriz de casos

| Caso | Variante | Esperado |
|---|---|---|
| `lab-bubble-composed` | `bubbles:true` · `composed:true` | capturado |
| `lab-quiet` | `bubbles:false` · `composed:false` | capturado |
| `lab-quiet-composed` | `bubbles:false` · `composed:true` | capturado |
| `lab-bubble-only` | `bubbles:true` · `composed:false` | capturado |
| `lab-stop` | `bubbles:true` + `stopPropagation()` | capturado |
| `lab-on-document` | dispatch en `document` | capturado |
| `lab-on-window` | dispatch en `window` | capturado |
| `lab-nested` | dispatch en elemento anidado | capturado |
| `lab-shadow-open` | shadow root abierto | capturado |
| `lab-shadow-closed` | shadow root cerrado | capturado |
| `lab-iframe` | iframe same-origin | **no capturado** (GAP conocido) |

Resultado actual: **11/11 con el comportamiento esperado**.

## Por qué se capturan los `bubbles:false`

El hook envuelve `EventTarget.prototype.dispatchEvent` **en el contexto de la
página**, así que intercepta el `dispatch` antes de que el evento llegue al
sistema de propagación: el evento se captura aunque no burbujee, aunque
`composed:false` y aunque se dispare dentro de un shadow root cerrado (el
`composedPath` de un shadow cerrado no expone el interior, pero el evento sí se
registra).

## Gap conocido: iframes

`src/background.ts` inyecta el hook con `target: { tabId }` (solo el frame
principal), por lo que **los eventos despachados dentro de un iframe no se
capturan**: el iframe tiene su propio `EventTarget.prototype`. La captura de
iframes requiere `target: { tabId, allFrames: true }` en la inyección del hook
y propagar el `postMessage` desde cada frame.

## Diff con la página antigua

`SPECS/test-custom-events.html` sigue siendo útil como fixture manual, pero
afirmaba que el shadow root cerrado *no* debe capturarse: con el hook actual sí
se captura. El laboratorio refleja el comportamiento real.

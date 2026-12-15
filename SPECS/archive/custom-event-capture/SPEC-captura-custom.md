# SPEC — Captura Total de CustomEvents

## Cambio: Captura total de CustomEvents en frontend (Chrome Extension)

### 1. Requisitos

- R1: Registrar TODO CustomEvent disparado por la página, independientemente de combinación de:
    - bubbles: true / false
    - composed: true / false
    - Shadow DOM abierto/cerrado
    - dispatch en cualquier EventTarget o Element
    - Creación dinámica de nodos o contextos (iframes, shadow roots, etc.)
- R2: Los eventos deben verse listados en el panel, con los siguientes datos por cada captura:
    - Nombre del evento (`event.type`)
    - Target (selector del elemento donde se disparó el dispatch)
    - Detail (si el evento tiene detail)
    - Timestamp
    - composedPath completo
    - Si es capturado por patch de prototipo (sí/no)
- R3: Debe filtrar para NO mostrar los eventos del panel de la extensión.
- R4: Permitir identificar, en el panel, los casos que NO puedan ser capturados por limitaciones del DOM (ej: shadow DOM cerrado no accedido, etc.)
- R5: Performance aceptable (sin memory leaks ni degradación visible del DOM).

---

### 2. Escenarios (Acceptance Criteria)

| Caso                           | Acción                                 | Esperado                                                                    |
|---------------------------------|----------------------------------------|-----------------------------------------------------------------------------|
| bubbles: true                   | Disparar CustomEvent con bubbles:true  | Capturado, aparece en el listado con todos los datos                        |
| bubbles: false                  | Disparar CustomEvent con bubbles:false | Capturado vía monkeypatch (dispatchEvent patch), aunque no burbujee         |
| composed: true                  | Disparar CustomEvent con composed:true | Capturado, aunque venga desde shadow DOM abierto                            |
| bubbles + composed              | Event con ambos: true                  | Capturado, path correcto                                                    |
| shadow root abierto             | Dispatch desde shadowRoot (open)       | Capturado, se muestra path completo hasta target original                   |
| evento con detail               | Dispatch con datos custom              | Se muestra el detail en listado                                             |
| en iframe                      | Dispatch dentro de iframe accesible    | Capturado SI el patch se reaplica correctamente                             |
| evento desde panel propio       | Panel dispara custom event             | NO se debe capturar ni mostrar                                              |
| evento en shadow DOM cerrado    | Dispatch en closed shadow              | NO capturable, debe informarse que no es posible por limitación del DOM     |

---

### 3. Qué se considera éxito

- TODOS los eventos de test `SPECS/test-custom-events.html` aparecen excepto los imposibles por DOM.
- Se visualizan correctamente todas las propiedades solicitadas.
- No hay duplicados ni missing events (salvo los imposibles por limitación de acceso).

---

### 4. Qué se considera falla

- Cualquier evento de los casos contemplados en test que no aparece en el panel.
- Se muestran eventos del propio panel de la extensión.
- Lenta la página/dramático consumo de memoria.
- No filtra ni informa imposibles (ej: shadow DOM cerrado).

---

### 5. Ejemplo sintético JSON de evento registrado

```
{
  "type": "user-login",
  "target": "button#login",
  "detail": {"userId": 12345},
  "timestamp": 1650424200000,
  "composedPath": ["#login", "body", "window"],
  "viaMonkeypatch": true
}
```

---

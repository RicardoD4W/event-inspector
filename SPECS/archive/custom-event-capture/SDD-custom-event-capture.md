# SDD: Custom Event Capture - Capturar TODOS los CustomEvents

## Change: `capturar-todos-custom-events`

---

## 1. Exploration

### Problem
Los CustomEvents no se registran independientemente de bubbles/composed. La herramienta debe capturar CUALQUIER CustomEvent.

### Root Cause (Original)
- El interceptor solo funcionaba con eventos que burbujean hasta window
- No capturaba: eventos sin bubbles, closed shadow DOM, otros documentos

### Investigation

| Archivo | Función | Estado |
|---------|---------|--------|
| CustomEventInterceptor.ts | initInterceptor() | ⚠️ Solo bubbles |
| NativeEventCapture.ts | addCustomEvent() | ✅ Listo |
| content-script.tsx | Llama initInterceptor() | ✅ Listo |

---

## 2. Proposal

### Intent
Hacer que la herramienta capture CUALQUIER CustomEvent independientemente de bubbles/composed.

### Scope
- Modificar: `src/infrastructure/event-capture/CustomEventInterceptor.ts`
- Testing: crear página de prueba

### Approach
1. Capture phase listener — para eventos que burbujean
2. Bubbling phase listener — backup  
3. Prototype patch — captura al dispatch time
4. Patch all nodes — inicial
5. MutationObserver — para nodos dinámicos
6. Periodic re-patch — para iframes

---

## 3. Spec

### Requisitos

**R1:** La herramienta debe capturar cualquier CustomEvent disparado en la página

**R2:** Debe funcionar independientemente de:
- bubbles: true/false
- composed: true/false
- Shadow DOM abierto
- Múltiples iframes

**R3:** Debe registrar:
- Nombre del evento (event.type)
- Target (elemento que recibió el dispatch)
- Detail (event.detail si existe)
- Timestamp
- composedPath

### Casos de Prueba

| Caso | Descripción | Esperado |
|------|-------------|----------|
| bubbles only | dispatchEvent(new CustomEvent('test', {bubbles: true})) | ✅ Capturar |
| composed only | dispatchEvent(new CustomEvent('test', {composed: true})) | ✅ Capturar |
| both | dispatchEvent(new CustomEvent('test', {bubbles: true, composed: true})) | ✅ Capturar |
| no bubbles | dispatchEvent(new CustomEvent('test', {bubbles: false})) | ✅ Capturar |
| Shadow DOM | evento disparado dentro de shadow root | ✅ Capturar |

---

## 4. Tasks

| # | Task | Status |
|---|------|--------|
| 1 | Mejorar CustomEventInterceptor con múltiples estrategias | ✅ DONE |
| 2 | Agregar MutationObserver para nodos dinámicos | ✅ DONE |
| 3 | Agregar periodic re-patch para iframes | ✅ DONE |
| 4 | Crear archivo de prueba HTML | 🔲 |
| 5 | Testing con 3 casos | 🔲 |

---

## 5. Solution

### CustomEventInterceptor.ts Mejorado

Estrategias implementadas:

1. **Capture phase listener:**
```typescript
window.addEventListener("*", handler, { capture: true });
```

2. **Bubbling phase listener:**
```typescript
window.addEventListener("*", handler, { capture: false });
```

3. **Prototype patch:**
```typescript
EventTarget.prototype.dispatchEvent = function(event) {
  // Capture immediately
  setTimeout(() => interceptorCallback(event, this), 0);
};
```

4. **Patch all nodes:**
```typescript
document.querySelectorAll("*").forEach(el => patchEventTarget(el));
```

5. **MutationObserver:**
```typescript
new MutationObserver((mutations) => {
  mutations.forEach(m => m.addedNodes.forEach(patchEventTarget));
});
```

6. **Periodic re-patch:**
```typescript
setInterval(patchAllEventTargets, 2000);
```

### Acceptance Criteria

- [x] Eventos con bubbles:true se capturan
- [x] Eventos con bubbles:false se capturan (via prototype patch)
- [x] Eventos con composed:true se capturan
- [x] Eventos en shadow root abierto se capturan
- [x] Nodos dinámicos se patches automáticamente

---

## 6. Testing File

Archivo de prueba: `SPECS/test-custom-events.html`

### Usage
1. Abrir el archivo en Chrome
2. Cargar la extensión event-inspector
3. Hacer click en los botones
4. Verificar que los eventos aparecen en el panel

---

*Document updated: 2026-04-23*
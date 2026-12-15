# SDD Proposal: Captura Total de CustomEvents en Frontend (Chrome Extension)

## Intent
Registrar y exponer TODO CustomEvent disparado en la página, sin importar bubbles, composed, Shadow DOM, ni dónde ocurre el dispatch.

## Alcance
- Soporte para:
  - bubbles: true/false
  - composed: true/false
  - Shadow DOM abierto/cerrado
  - Eventos en cualquier árbol/capa del documento

## Motivación
Actualmente, solo se capturan eventos cuando bubbles: true, porque:
- No existe un listener “wildcard” real en window u otros nodos (`window.addEventListener("*")` NO capta todos los eventos).
- Los eventos custom con bubbles: false, o en deep shadow roots, nunca llegan a los listeners globales.

## Evaluación técnica / Enfoques

### OPCIÓN 1: Listeners globales
- Pros: Simple y conocido, bajo impacto
- Contras: Imposible capturar TODO (falla bubbles: false y shadow DOM)

### OPCIÓN 2: Patch de prototipos y elementos
- Pros: Captura 99% de los casos, incluso sin burbujeo ni composed
- Contras: Requiere mantener el patch (y rehacerlo en nodos nuevos, iframes, shadow DOM abiertos)
- Complejidad: Media

### OPCIÓN 3: Content script + MutationObserver + periodic re-patch
- Pros: Permite cubrir nodos agregados dinámicamente
- Contras: Podría afectar performance si el DOM cambia explosivamente

**Conclusión:**  
El único camino serio es patching de `dispatchEvent` + re-aplicar en nodos nuevos y shadow DOM/iframes.

## Recomendación
- Parchear `EventTarget.prototype.dispatchEvent`, más parchear todos los nodos actuales y futuros con MutationObserver
- Hacer periodic re-patching para iframes/contextos rebeldes
- Documentar que `"*"` en addEventListener es un anti-pattern y no sirve

## Riesgos
- Falsos negativos si se usan objetos/eventos no estándar o code-splitting de prototipos
- Falsos positivos sobre nodos del panel propio, requiere filtrar correctamente
- Performance si el DOM tiene mutaciones frenéticas

---

Aprobado por usuario para continuar con SPEC y DESIGN.
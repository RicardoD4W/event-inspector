# DESIGN — Captura Total de CustomEvents

## 1. Patching de dispatchEvent y prototipo
- Parchear `EventTarget.prototype.dispatchEvent` para interceptar TODOS los CustomEvents, sin depender de burbujeo ni composed.
    - Dentro del patch, llamar al interceptor con info del evento y el target.
    - Debe soportar múltiples inyecciones pero prevenir doble patch (marcar con symbol).
- Parchear también instancias/nodos directos en el DOM (especialmente si son creados después del primer load).
- El patch debe ejecutarse apenas se cargue el content script, antes de que apps cliente registren sus propios patches o listeners.

## 2. Manejo de nodos dinámicos y contextos nuevos
- Usar MutationObserver:
    - Observar todo el documento por nodos agregados.
    - Por cada nuevo nodo, verificar si es un elemento relevante y repatchear su `dispatchEvent` si es necesario.
- Repetir periodic patch (cada 1–2 segundos):
    - Volver a recorrer el DOM y parchear elementos nuevas (defensivo especialmente para iframes, shadow roots o apps que hacen reemplazos en caliente).

## 3. Soporte para shadow roots e iframes
- Para shadow roots abiertos:
    - Parchear el root y todos sus hijos cuando se detecta/monta.
    - Observar via MutationObserver (setearlo en cada nuevo shadow root abierto).
- Para iframes:
    - Detectar si el iframe es accesible (misma política de origen).
    - Injectar el patch en el document/contexto hijo de cada iframe.

## 4. Filtros y evitación de duplicados/panel propio
- No registrar eventos generados por el panel de la extensión (panel propio). Detectar el panel root (`event-inspector-container` u otro id) y filtrar del target/events por composedPath.
- Prevenir doble patch — marca cada elemento/parche con Symbol único.

## 5. Resiliencia/limitaciones
- Documentar en código y panel: “NO es posible capturar eventos en shadow roots CERRADOS, ni en iframes cross-origin. Limite del DOM.”
- If el patch al prototipo falla (por bloqueo del sitio, CSP, etc), rendirse y mostrar warning visible en la UI.

## 6. Performance
- MutationObserver limitado: si el DOM muta de forma extrema, throttle y alertar.
- Guardar solo las últimas N capturas (window de eventos, configurable, ej: 200).

---

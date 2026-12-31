# Changelog

Historial de las versiones publicadas de **Event Inspector**.

## 1.2.0 — en desarrollo

Ciclo abierto: la versión se publica cuando terminen las features pendientes.

### Añadido

- La lista de eventos ya no se mueve sola cuando entra un evento nuevo. Al desplazar la lista, la vista se queda quieta y el evento que estabas revisando sigue a la vista; al volver arriba, el comportamiento es el de siempre y cada evento nuevo aparece al principio.

### Modificado

- La lista ya no rehace las filas visibles cuando entra un evento: con 200 eventos, entrar uno baja el trabajo del navegador de 3,5 ms a 2,6 ms con la lista arriba del todo, y de 2,9 ms a 2,3 ms con la lista desplazada.
- El inspector se desliza en lugar de saltar: al abrir un evento o volver a la lista, el panel se mueve y cambia de tamaño con una transición continua, y las vistas entran y salen fundidas.
- La cabecera del inspector es igual en todas las vistas: todos sus botones miden lo mismo, con el mismo icono, y el título hace de asa para arrastrar el panel.

### Corregido

- El inspector ya no se sale de la pantalla al abrir el detalle de un evento: el panel se recoloca solo, su ancho y su alto se limitan al de la ventana y el detalle se desplaza dentro del panel. Al volver a la lista, el panel recupera la posición que tenía.
- El inspector ya no cambia de sitio al abrir el detalle. La posición que eliges arrastrándolo es la base, y solo se corrige cuando el detalle no cabe: pegado al borde derecho se desplaza lo justo para no salirse, y en cualquier otro sitio se queda exactamente donde lo pusiste. Da igual cuántas veces abras y cierres el detalle: el panel no salta a ninguna esquina y al volver a la lista sigue en su sitio.

## 1.1.0 — 28/12/2026

Publicada en la Chrome Web Store:
<https://chromewebstore.google.com/detail/event-inspector/idpkkomaoijnoajodladlghfidmfbgfj>

### Añadido

- Comprobación automática de la captura: el laboratorio de eventos verifica los 11 casos (nativos, custom, bubbling, shadow DOM) contra el paquete final que se publica, no contra el código fuente.
- Iconos vectoriales en WebP, con el SVG maestro como fuente.
- Ejecución rápida de las pruebas de navegador sin reconstruir antes (`pnpm test:e2e:only`).

### Modificado

- Extensión mucho más ligera: el paquete baja de 90,0 kB a 24,0 kB y el script del panel de 229,7 kB a 58,2 kB. Se descarga e instala antes.
- Motor del panel cambiado a Preact y eliminado React.
- El panel solo pinta las filas que se ven: con 200 eventos pintaba las 200 y ahora pinta 17.
- El panel se repinta como máximo una vez por fotograma: una ráfaga de eventos provocaba un repintado por evento y ahora provoca uno.
- La región viva avisa como máximo una vez cada 700 ms: antes anunciaba cada captura y saturaba al lector de pantalla.
- El grupo «Custom» aparece desplegado al abrir el panel.
- Estructura interna reorganizada por funcionalidad (`src/features/`), con una API pública por bloque y una única raíz de composición.
- La suite de pruebas tarda menos: de 11,3 s a 6,6 s, con la misma cobertura.

### Corregido

- El anuncio del lector de pantalla enseñaba el evento más antiguo en lugar del más reciente.
- Las capturas de la tienda salían sin los eventos custom, porque el clic del script de captura los colapsaba.
- El campo de búsqueda y el de color solo reaccionaban al salir del campo, no mientras se escribe.
- El realce de foco y el resaltado al pasar el ratón dejaron de funcionar con el cambio de motor; ambos vuelven a funcionar.

### Comparativa 1.0.0 → 1.1.0

| Categoría | v1.0.0 | v1.1.0 | Mejora |
| --- | --- | --- | --- |
| Paquete de la extensión (ZIP de la tienda) | 90,0 kB | 24,0 kB | **−73,4 %** |
| Script del panel (`content-script.js`) | 229,7 kB | 58,2 kB | **−74,7 %** |
| Iconos incluidos | 17,4 kB (PNG) | 2,5 kB (WebP) | **−85,4 %** |
| Gancho de captura en la página | 2,9 kB | 1,4 kB | **−51,8 %** |
| Filas pintadas con 200 eventos | 200 | 17 | **−91,5 %** |
| Formateos de hora por captura nueva | 225 | 3 | **−98,8 %** |
| Tiempo para 50 capturas nuevas * | 2.680 ms | 65 ms | **−97,6 %** |
| Dependencias de desarrollo | 15 | 10 | **−33,3 %** |
| Suite de pruebas (Vitest) * | 11,3 s | 6,6 s | **−41,6 %** |
| Pruebas | 128 (21 ficheros) | 135 (23 ficheros) | +5,5 % |

Medido en la misma máquina (Node 24.21.0, pnpm 12.14.0), con la v1.0.0
reconstruida desde su commit y el mismo orden de tablas en la prueba. Los
tamaños en bytes y los recuentos son exactos; los tiempos (*) dependen del
equipo y de la carga, y pueden variar entre ejecuciones.

## 1.0.0 — 27/12/2026

Publicada en la Chrome Web Store:
<https://chromewebstore.google.com/detail/event-inspector/idpkkomaoijnoajodladlghfidmfbgfj>

### Incluye

- Captura en tiempo real de los eventos que dispara la página: los nativos del DOM (click, input, submit, focus, keydown, pointer…) y los `CustomEvent` que lanza la propia aplicación, con su payload `detail` intacto.
- Dos grupos separados (nativo y custom) para leerlos en paralelo y distinguir al instante los que vienen del navegador de los que vienen de la aplicación.
- El objetivo, no una suposición: cada evento muestra el elemento que lo disparó como selector CSS, la marca de tiempo, las propiedades del evento y el *event path* cuando la captura cruza una frontera de shadow DOM.
- Salto al elemento: al hacer clic en un evento, el panel desplaza la página hasta su objetivo y lo resalta, con el color configurado.
- Ajustes que controlan de verdad: qué eventos nativos se capturan, agrupados por la interfaz DOM a la que pertenecen (`Event > UIEvent > MouseEvent > PointerEvent`), con casilla por rama y por evento, más el color del resaltado.
- Pausa, reanudar y limpiar la captura sin perder lo ya capturado.
- Teclado y lectores de pantalla: todos los controles son alcanzables con Tab, muestran foco visible y los eventos capturados se anuncian.
- Posición del panel persistente entre sesiones (`chrome.storage.local`).
- Privado por diseño: sin cuenta, sin analítica, sin peticiones de red y sin código remoto. Los eventos capturados nunca salen de la página inspeccionada.

### Nota de licencia

Proyecto privado: todos los derechos reservados. Se puede leer y marcar con una
estrella, pero no se concede permiso para usar, copiar, modificar, publicar,
distribuir, monetizar ni crear obras derivadas sin autorización previa por
escrito. Ver `LICENSE`.

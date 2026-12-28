# Versiones

Historial de las versiones publicadas de **Event Inspector**.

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
